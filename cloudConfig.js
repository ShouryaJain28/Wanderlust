const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
})

const storage = {
    _handleFile(req, file, callback) {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "wanderlust_DEV",
                allowed_formats: ["png", "jpg", "jpeg"],
                resource_type: "image",
            },
            (error, result) => {
                if (error) {
                    return callback(error);
                }
                if (!result) {
                    return callback(new Error("Cloudinary did not return an uploaded image."));
                }
                callback(null, {
                    path: result.secure_url,
                    filename: result.public_id,
                });
            }
        );
        file.stream.pipe(uploadStream);
    },
    _removeFile(req, file, callback) {
        cloudinary.uploader.destroy(
            file.filename,
            { resource_type: "image" },
            callback
        );
    },
};

module.exports = {
    cloudinary,
    storage,
};