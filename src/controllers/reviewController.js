const { isValidObjectId } = require("mongoose");
const { createReviewService } = require("../services/reviewService");

const handleError = (res, error) => {
  if (error.statusCode)
    return res.status(error.statusCode).json({ message: error.message });
  if (error.name == "ValidationError") {
    const errors = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({ error: "Datos inválidos", errors });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: "Esta cita ya tiene una reseña" });
  }
  return res.status(500).json({ error: "Error interno del servidor" });
};

const createReview = async (req, res) => {
  try {
    const review = await createReviewService(req.user.id, req.body);
    res.status(201).json(review);
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createReview };
