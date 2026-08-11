import React from 'react';
import { motion } from 'framer-motion';
// This import requires the CSS file to be in the same folder
import '../styles/FeaturedCategories.css'; 

// This is mock data. You can replace this with data from your API.
const categoryData = [
  { category: 'Fruits', subtext: 'e.g., Apple' },
  { category: 'Vegetables', subtext: 'e.g., Broccoli' },
  { category: 'Dairy', subtext: 'e.g., Milk' },
  { category: 'Bakery', subtext: 'e.g., Bread' },
  { category: 'Beverages', subtext: 'e.g., Juice' },
  { category: 'Pantry', subtext: 'e.g., Pasta' },
  { category: 'Meat & Fish', subtext: 'e.g., Chicken' },
  { category: 'Household', subtext: 'e.g., Cleaner' },
];

// Animation variants for Framer Motion
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05, // Stagger animation
      duration: 0.3,
    },
  }),
};

const FeaturedCategories = () => {
  return (
    <section className="category-section">
      <h2 className="section-title">Shop by Category</h2>
      <div className="category-grid">
        {categoryData.map((item, index) => (
          <motion.a
            href={`/products?category=${item.category.toLowerCase()}`}
            className="category-card"
            key={index}
            custom={index} // Pass index for stagger delay
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
          >
            {/* --- THIS IS THE FIX ---
              h3 is now the main category (big text)
              p is now the subtext (small text)
            */}
            <h3 className="category-card-title">{item.category}</h3>
            <p className="category-card-subtext">{item.subtext}</p>
          </motion.a>
        ))}
      </div>
    </section>
  );
};

export default FeaturedCategories;