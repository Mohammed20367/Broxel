/* =====================================================
   BROXEL — CONFIGURATION FILE
   Central place for site-wide settings.
   Edit values here — no need to touch HTML or other JS.
   ===================================================== */

const BROXEL_CONFIG = {
  // Company contact info
  companyName: "Broxel",
  phone: "01240017871",
  email: "info@broxel.com",
  address: "Industrial Zone, Suez, Egypt",

  // WhatsApp number MUST be in international format, no + or spaces
  // e.g. Egypt number 01240017871 -> "201240017871"
  whatsappNumber: "201240017871",
  whatsappDefaultMessage: "Hello Broxel, I'm interested in your products.",

  // Optional social links — leave empty string to hide a given icon
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: ""
  },

  // Google Maps embed URL (replace with your real embed link)
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1!2d0!3d0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sSuez%2C+Egypt!5e0!3m2!1sen!2seg!4v0",

  // Data file paths
  dataPaths: {
    categories: "data/categories.json",
    products: "data/products.json"
  },

  // Number of items to show in "Featured" sections on the homepage
  featuredCategoriesLimit: 6,
  featuredProductsLimit: 6
};

/**
 * Builds a WhatsApp chat link using the configured phone number and message.
 * @param {string} [customMessage] - Optional override message (e.g. for a specific product).
 * @returns {string} Full wa.me URL
 */
function getWhatsappLink(customMessage) {
  const message = encodeURIComponent(customMessage || BROXEL_CONFIG.whatsappDefaultMessage);
  return `https://wa.me/${BROXEL_CONFIG.whatsappNumber}?text=${message}`;
}