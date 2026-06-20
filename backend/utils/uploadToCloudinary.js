import cloudinary from '../config/cloudinary.js';

/**
 * Uploads a buffer to Cloudinary using upload_stream.
 * @param {Buffer} fileBuffer - File buffer from multer
 * @param {string} folder - Destination folder on Cloudinary
 * @returns {Promise<object>} Cloudinary upload result
 */
export const uploadToCloudinary = (fileBuffer, folder = 'studentgig') => {
  return new Promise((resolve, reject) => {
    // If Cloudinary is not configured or credentials are placeholders, fallback to mock upload for easier local onboarding
    if (
      !process.env.CLOUDINARY_CLOUD_NAME || 
      process.env.CLOUDINARY_CLOUD_NAME === 'your_cloudinary_cloud_name' ||
      process.env.CLOUDINARY_CLOUD_NAME === 'placeholder'
    ) {
      console.warn('Cloudinary not configured. Simulating mock file upload.');
      return resolve({
        secure_url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=300&q=80',
        public_id: 'mock_cloudinary_id'
      });
    }

    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    stream.end(fileBuffer);
  });
};
