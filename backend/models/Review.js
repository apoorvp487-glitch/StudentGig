import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, required: true }
}, {
  timestamps: true
});

// Compound unique index: A user can review another user only once per project
ReviewSchema.index({ reviewer: 1, project: 1 }, { unique: true });

// Post-save middleware to update User rating and reviewCount
ReviewSchema.post('save', async function() {
  const Review = this.constructor;
  try {
    const stats = await Review.aggregate([
      { $match: { reviewee: this.reviewee } },
      {
        $group: {
          _id: '$reviewee',
          avgRating: { $avg: '$rating' },
          nReviews: { $sum: 1 }
        }
      }
    ]);

    if (stats.length > 0) {
      await mongoose.model('User').findByIdAndUpdate(this.reviewee, {
        rating: Math.round(stats[0].avgRating * 10) / 10,
        reviewCount: stats[0].nReviews
      });
    }
  } catch (error) {
    console.error('Error updating user rating in hook:', error);
  }
});

const Review = mongoose.model('Review', ReviewSchema);
export default Review;
