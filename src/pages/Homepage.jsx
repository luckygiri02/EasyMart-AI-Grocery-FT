import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";
import "../styles/homepage.css";
import axios from "axios";
import ProductModal from "../components/ProductModal";
import ProductCard from "../components/ProductCard";
const API_BASE_URL = import.meta.env.VITE_API_URL;
// AI Service remains unchanged as requested
const AIService = {
  async makeAIRequest(endpoint, data) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/ai/${endpoint}`,
        data,
      );
      return response.data.content;
    } catch (error) {
      console.error(
        `AI ${endpoint} error:`,
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  getRecommendations: async (userId, products) => {
    try {
      const response = await AIService.makeAIRequest("recommendations", {
        products: products.slice(0, 20),
        userId,
      });

      const jsonMatch = response.match(/\[.*?\]/s);
      if (jsonMatch) {
        try {
          const recommendedIds = JSON.parse(jsonMatch[0]);
          if (Array.isArray(recommendedIds)) {
            return products.filter((p) => recommendedIds.includes(p._id));
          }
        } catch (parseError) {
          console.error("JSON parse error:", parseError);
        }
      }

      const productNames = products.map((p) => p.name.toLowerCase());
      const recommendedProducts = productNames
        .filter((name) => response.toLowerCase().includes(name))
        .map((name) => products.find((p) => p.name.toLowerCase() === name)?._id)
        .filter((id) => id);

      if (recommendedProducts.length >= 4) {
        return products
          .filter((p) => recommendedProducts.includes(p._id))
          .slice(0, 6);
      }

      throw new Error("Invalid response format from AI");
    } catch (error) {
      console.error("AI recommendation error:", error.message);
      return products
        .filter((p) => p.isActive !== false)
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);
    }
  },

  semanticSearch: async (query, products) => {
    try {
      const response = await AIService.makeAIRequest("search", {
        query,
        products: products.slice(0, 30),
      });

      const jsonMatch = response.match(/\[.*?\]/s);
      if (jsonMatch) {
        try {
          const matchingIds = JSON.parse(jsonMatch[0]);
          if (Array.isArray(matchingIds)) {
            return products.filter((p) => matchingIds.includes(p._id));
          }
        } catch (parseError) {
          console.error("JSON parse error:", parseError);
        }
      }

      const productNames = products.map((p) => p.name.toLowerCase());
      const matchingProducts = productNames
        .filter((name) => response.toLowerCase().includes(name))
        .map((name) => products.find((p) => p.name.toLowerCase() === name)?._id)
        .filter((id) => id);

      if (matchingProducts.length > 0) {
        return products.filter((p) => matchingProducts.includes(p._id));
      }

      throw new Error("Invalid response format from AI");
    } catch (error) {
      console.error("AI search error:", error.message);
      return products.filter(
        (product) =>
          product.name.toLowerCase().includes(query.toLowerCase()) ||
          (product.description &&
            product.description.toLowerCase().includes(query.toLowerCase())),
      );
    }
  },

  generateProductDescription: async (productName, category) => {
    try {
      const response = await AIService.makeAIRequest("description", {
        productName,
        category,
      });
      return (
        response.slice(0, 150) ||
        `Fresh ${productName} - perfect for your needs.`
      );
    } catch (error) {
      console.error("AI description generation error:", error.message);
      return `Fresh ${productName} - perfect for your needs.`;
    }
  },
};

const Homepage = () => {
  const { logout, user } = useAuth();
  const { cart, addToCart } = useCart();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiDescription, setAiDescription] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ---------------------------
  // VOICE SEARCH STATES
  // ---------------------------
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // ---------------------------
  // CHATBOT STATES
  // ---------------------------
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  const chatEndRef = useRef(null);

  const [sessionId, setSessionId] = useState(
    localStorage.getItem("chatSessionId") || null,
  );

  const CHATBOT_API = `${API_BASE_URL}/api/chatbot`;
  // ---------------------------
  // AI MEAL PLANNER STATES
  // ---------------------------
  const [mealQuery, setMealQuery] = useState("");
  const [mealPlan, setMealPlan] = useState(null);
  const [mealLoading, setMealLoading] = useState(false);
  const [mealError, setMealError] = useState("");

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  const openModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleCategoryClick = (categoryName) => {
    navigate("/categories", {
      state: { scrollToCategory: categoryName, expandCategory: true },
    });
  };

  const getRandomProducts = (productsArray, count) => {
    const shuffled = [...productsArray].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  // ---------------------------
  // SURPRISE ME RANDOM PROMPTS
  // ---------------------------
  const surpriseQueries = [
    "healthy breakfast",
    "high protein gym meal",
    "veg dinner",
    "quick snacks",
    "weight loss lunch",
    "south indian meal",
    "indian curry meal",
    "cold coffee",
    "paneer dish",
    "chicken meal",
    "kids lunchbox",
    "low carb meal",
    "evening tea snacks",
    "dessert ideas",
    "fruit smoothie",
    "party snacks",
  ];

  const handleSurpriseMe = () => {
    const random =
      surpriseQueries[Math.floor(Math.random() * surpriseQueries.length)];
    setMealQuery(random);

    if (!mealLoading) {
      generateMealPlan(random);
    }
  };

  // ---------------------------
  // VOICE SEARCH INIT
  // ---------------------------
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);

      setTimeout(() => {
        handleSearchAuto(transcript);
      }, 300);
    };

    recognitionRef.current = recognition;
  }, []);

  const startVoiceSearch = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    } else {
      alert("Voice Search not supported in this browser!");
    }
  };

  const handleSearchAuto = async (queryText) => {
    if (isAiLoading) return;
    if (!queryText.trim()) {
      setSearchResults(null);
      return;
    }

    setIsAiLoading(true);
    try {
      const results = await AIService.semanticSearch(queryText, products);
      setSearchResults(results);
    } catch (error) {
      setError("Search failed. Please try again.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Auto scroll chatbot
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  // Load chatbot history
  useEffect(() => {
    const loadHistory = async () => {
      if (!sessionId) {
        setChatMessages([
          {
            sender: "bot",
            text: "👋 Hi! Welcome to EasyMart Chatbot.\n\nAsk me:\n- Milk price\n- Rice available\n- Today deals\n- Discount products\n- Delivery time\n- Payment options",
          },
        ]);
        return;
      }

      try {
        const res = await axios.get(`${CHATBOT_API}/history/${sessionId}`);

        if (res.data?.messages?.length > 0) {
          setChatMessages(res.data.messages);
        } else {
          setChatMessages([
            {
              sender: "bot",
              text: "👋 Welcome back! Ask me about products or deals 😊",
            },
          ]);
        }
      } catch (err) {
        setChatMessages([
          {
            sender: "bot",
            text: "👋 Hi! Welcome to EasyMart Chatbot.\nAsk me about products, deals, discounts and delivery 😊",
          },
        ]);
      }
    };

    loadHistory();
  }, [sessionId]);

  const sendChatMessage = async (customMessage = null) => {
    const userText = customMessage || chatMessage;

    if (!userText.trim()) return;

    setChatMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setChatMessage("");
    setChatLoading(true);

    try {
      const res = await axios.post(`${CHATBOT_API}/ask`, {
        message: userText,
        sessionId: sessionId,
      });

      if (res.data.sessionId && !sessionId) {
        setSessionId(res.data.sessionId);
        localStorage.setItem("chatSessionId", res.data.sessionId);
      }

      setChatMessages((prev) => [
        ...prev,
        { sender: "bot", text: res.data.reply },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { sender: "bot", text: "⚠️ Server error. Please try again later." },
      ]);
    }

    setChatLoading(false);
  };

  const clearChatSession = () => {
    localStorage.removeItem("chatSessionId");
    setSessionId(null);

    setChatMessages([
      {
        sender: "bot",
        text: "✅ New Chat Started!\nAsk me: 'today deals' or 'milk price' 😊",
      },
    ]);
  };

  // ---------------------------
  // AI MEAL PLANNER FUNCTIONS
  // ---------------------------
  const generateMealPlan = async (customQuery = null) => {
    if (mealLoading) return;
    const finalQuery = customQuery || mealQuery;

    if (!finalQuery.trim()) return;

    setMealLoading(true);
    setMealError("");
    setMealPlan(null);

    try {
      const lastCall = localStorage.getItem("mealLastCall");

      if (lastCall && Date.now() - Number(lastCall) < 10000) {
        setMealError("⏳ Please wait 10 seconds before generating again.");

        setMealLoading(false);

        return;
      }

      localStorage.setItem("mealLastCall", Date.now());
      const res = await axios.post(`${API_BASE_URL}/api/ai/meal-plan`, {
        query: finalQuery,
        products: products.slice(0, 80),
      });

      const parsed = JSON.parse(res.data.content);
      setMealPlan(parsed);
    } catch (err) {
      console.error("Meal plan error:", err);
      setMealError("Meal plan failed. Please try again.");
    } finally {
      setMealLoading(false);
    }
  };

  const addMealItemsToCart = async () => {
    if (!mealPlan?.availableItems?.length) {
      alert("⚠️ No available items found in store.");
      return;
    }

    for (let itemName of mealPlan.availableItems) {
      const match = products.find((p) =>
        p.name.toLowerCase().includes(itemName.toLowerCase()),
      );

      if (match) {
        await addToCart(match._id, 1);
      }
    }

    alert("✅ Available meal items added to cart!");
  };

  // ---------------------------
  // LOAD PRODUCTS + CATEGORIES
  // ---------------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [productsResponse, categoriesResponse] = await Promise.all([
  axios.get(`${API_BASE_URL}/api/products`),
  axios.get(`${API_BASE_URL}/api/categories`)
]);

        const prods = productsResponse.data || [];
        setProducts(prods);

        const cats = (categoriesResponse.data || []).map((cat) => {
          const sampleProduct = prods.find((p) => {
            const catField = (p.categoryId?.name || p.category || "")
              .toString()
              .toLowerCase();
            return catField === cat.name.toLowerCase();
          });
          return {
            name: cat.name,
            sampleProduct: sampleProduct ? sampleProduct.name : "",
          };
        });

        setCategories(cats);

        if (prods.length > 0) {
          // Load only once

          if (!sessionStorage.getItem("aiLoaded")) {
            loadAiRecommendations(prods);

            generateStoreDescription();

            if (prods.length > 0) {
              const cachedRecs = sessionStorage.getItem(
                "cachedRecommendations",
              );

              const cachedDesc = sessionStorage.getItem(
                "cachedStoreDescription",
              );

              if (cachedRecs) {
                setAiRecommendations(JSON.parse(cachedRecs));
              } else {
                const recs = await AIService.getRecommendations(
                  user?._id,
                  prods,
                );

                setAiRecommendations(recs);

                sessionStorage.setItem(
                  "cachedRecommendations",
                  JSON.stringify(recs),
                );
              }

              if (cachedDesc) {
                setAiDescription(cachedDesc);
              } else {
                const desc = await AIService.generateProductDescription(
                  "EasyMart Grocery Store",
                  "Grocery",
                );

                setAiDescription(desc);

                sessionStorage.setItem("cachedStoreDescription", desc);
              }
            }
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const loadAiRecommendations = async (productsList) => {
    setIsAiLoading(true);
    try {
      const recommendedProducts = await AIService.getRecommendations(
        user?._id,
        productsList,
      );
      setAiRecommendations(recommendedProducts);
    } catch (error) {
      console.error("Failed to load AI recommendations:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const generateStoreDescription = async () => {
    try {
      const description = await AIService.generateProductDescription(
        "EasyMart Grocery Store",
        "Grocery",
      );
      setAiDescription(description);
    } catch (error) {
      setAiDescription(
        "Your premium online grocery store with the freshest produce and fastest delivery.",
      );
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    setIsAiLoading(true);
    try {
      const results = await AIService.semanticSearch(searchQuery, products);
      setSearchResults(results);
    } catch (error) {
      setError("Search failed. Please try again.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // 🔥 FEATURED PRODUCTS FIXED
  const featuredProducts = getRandomProducts(
    products.filter((product) => product.isActive !== false),
    Math.min(10, Math.max(8, products.length)),
  );

  const displayProducts = searchResults || featuredProducts;

  if (loading) {
    return (
      <div className="homepage-container">
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="homepage-container">
      <header className="main-header">
        <div className="logo" onClick={() => navigate("/")}>
          EasyMart
        </div>

        {/* SEARCH BAR WITH MIC */}
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <button type="submit">Search</button>

          <button
            type="button"
            className={`mic-btn ${isListening ? "listening" : ""}`}
            onClick={startVoiceSearch}
            title="Voice Search"
          >
            🎤
          </button>
        </form>

        <nav className="main-nav">
          <Link to="/categories">Categories</Link>
          <Link to="/account">My Account</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/deals" className="nav-link">
            Deals
          </Link>
        </nav>

        <div className="header-actions">
          <button className="cart-btn" onClick={() => navigate("/cart")}>
            Cart <span className="cart-count">{itemCount}</span>
          </button>
          {user ? (
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="logout-btn"
            >
              Logout
            </button>
          ) : (
            <button onClick={() => navigate("/login")} className="login-btn">
              Login
            </button>
          )}
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <h1>Fresh Groceries, Delivered Fast.</h1>
            <p>{aiDescription}</p>
            <button
              className="hero-cta"
              onClick={() => navigate("/categories")}
            >
              Shop All Products
            </button>
          </div>
        </section>

        {/* AI MEAL PLANNER */}
        <section className="meal-planner-section">
          <h2>
            🍱 AI Meal Planner <span className="ai-tag">NEW</span>
          </h2>
          <p>
            Type your requirement like: "healthy breakfast", "gym diet", "dinner
            ideas"
          </p>

          <div className="meal-input-row">
            <input
              type="text"
              placeholder="Example: healthy breakfast"
              value={mealQuery}
              onChange={(e) => setMealQuery(e.target.value)}
            />

            <button onClick={() => generateMealPlan()} disabled={mealLoading}>
              {mealLoading ? "Generating..." : "Generate"}
            </button>

            <button className="surprise-btn" onClick={handleSurpriseMe}>
              🎲 Surprise Me
            </button>
          </div>

          {mealError && <p className="meal-error">{mealError}</p>}

          {mealPlan && (
            <div className="meal-structured-card">
              <div className="meal-box meal-name-box">
                <h3>🍽️ Meal Name</h3>
                <div className="meal-name-text">{mealPlan.mealName}</div>
                <div className="meal-desc-text">{mealPlan.mealDescription}</div>
              </div>

              <div className="meal-box meal-ingredients-box">
                <h3>🧾 List of Ingredients</h3>

                {mealPlan.items?.length > 0 ? (
                  <ul className="meal-list">
                    {mealPlan.items.map((it, index) => (
                      <li key={index}>• {it}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="meal-empty-text">⚠️ No ingredients found.</p>
                )}
              </div>

              <div className="meal-box meal-store-box">
                <h3>🛒 Available Items in Our Store</h3>
                <p className="meal-subtext">
                  We checked your store database and matched ingredients.
                </p>

                {mealPlan.availableItems?.length > 0 ? (
                  <ul className="meal-list available">
                    {mealPlan.availableItems.map((it, index) => (
                      <li key={index}>✅ {it}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="meal-empty-text">
                    ❌ No ingredients found in store.
                  </p>
                )}

                <button className="add-all-btn" onClick={addMealItemsToCart}>
                  ➕ Add Available Items to Cart
                </button>

                {mealPlan.missingItems?.length > 0 && (
                  <div className="meal-missing-box">
                    <h4>❌ Not Available Items</h4>
                    <ul className="meal-list missing">
                      {mealPlan.missingItems.map((it, index) => (
                        <li key={index}>🚫 {it}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {searchResults && (
          <section className="search-results-section">
            <h2>
              Search Results for "{searchQuery}"{" "}
              <span className="ai-tag">AI-Powered</span>
            </h2>
            {isAiLoading ? (
              <div className="loading">Searching...</div>
            ) : (
              <div className="product-grid">
                {searchResults.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onClick={() => openModal(product)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {!searchResults && aiRecommendations.length > 0 && (
          <section className="ai-recommendations-section">
            <h2>
              Recommended For You <span className="ai-tag">AI-Powered</span>
            </h2>
            <div className="product-grid">
              {aiRecommendations.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onClick={() => openModal(product)}
                />
              ))}
            </div>
          </section>
        )}

        <section id="categories" className="categories-section">
          <h2>Shop by Category</h2>
          <div className="category-grid">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="category-card"
                onClick={() => handleCategoryClick(cat.name)}
              >
                <div className="category-card-inner">
                  <h3 className="category-title">{cat.name}</h3>
                  <p className="category-sub">
                    {cat.sampleProduct || "Explore"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {!searchResults && (
          <section id="deals" className="deals-section">
            <h2>Featured Products</h2>
            <div className="product-grid">
              {displayProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onClick={() => openModal(product)}
                />
              ))}
            </div>
          </section>
        )}

        <section className="why-us-section">
          <h2>Why Choose EasyMart?</h2>
          <div className="features-grid">
            <div className="feature-item">
              <h4>Lightning-Fast Delivery</h4>
              <p>Get your order delivered in record time.</p>
            </div>
            <div className="feature-item">
              <h4>Premium Quality</h4>
              <p>We source only the freshest and highest-quality products.</p>
            </div>
            <div className="feature-item">
              <h4>AI-Powered Recommendations</h4>
              <p>Smart suggestions tailored to your taste.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="main-footer">
        <p>&copy; 2026 EasyMart. All rights reserved.</p>
        <p>Powered by AI Technology</p>
      </footer>

      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={closeModal}
      />

      {/* CHATBOT FLOAT BUTTON */}
      <div className="chatbot-float">
        <button
          className="chatbot-toggle-btn"
          onClick={() => setChatOpen(!chatOpen)}
        >
          💬
        </button>
      </div>

      {/* CHATBOT WINDOW */}
      {chatOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div>
              <h4>EasyMart Assistant</h4>
              <small>Deals • Products • Stock</small>
            </div>

            <div className="chatbot-header-actions">
              <button className="chatbot-new-btn" onClick={clearChatSession}>
                New
              </button>
              <button
                className="chatbot-close-btn"
                onClick={() => setChatOpen(false)}
              >
                ✖
              </button>
            </div>
          </div>

          {/* QUICK BUTTONS */}
          <div className="chatbot-quick-buttons">
            <button onClick={() => sendChatMessage("today deals")}>
              🔥 Today Deals
            </button>
            <button onClick={() => sendChatMessage("discount products")}>
              💸 Discounts
            </button>
            <button onClick={() => sendChatMessage("delivery time")}>
              🚚 Delivery
            </button>
            <button onClick={() => sendChatMessage("payment options")}>
              💳 Payment
            </button>
          </div>

          {/* MESSAGES */}
          <div className="chatbot-messages">
            {chatMessages.map((msg, index) => (
              <div
                key={index}
                className={`chatbot-message ${msg.sender === "user" ? "user" : "bot"}`}
              >
                {msg.text}
              </div>
            ))}

            {chatLoading && (
              <div className="chatbot-message bot">✍️ Typing...</div>
            )}

            <div ref={chatEndRef}></div>
          </div>

          {/* INPUT */}
          <div className="chatbot-input-area">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
              placeholder="Ask: milk price / today deals"
            />
            <button onClick={() => sendChatMessage()}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Homepage;
