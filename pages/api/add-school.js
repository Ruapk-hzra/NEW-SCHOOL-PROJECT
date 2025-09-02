import pool from '../../utils/db'; // Path to your db.js file
import { IncomingForm } from 'formidable'; // For handling file uploads
import path from 'path'; // Node.js built-in module for path manipulation
import fs from 'fs'; // Node.js built-in module for file system operations

// This configuration disables Next.js's default body parser
// because formidable will handle parsing multipart/form-data for file uploads.
export const config = {
  api: {
    bodyParser: false,
  },
};

// This is the main API route handler function
export default async function handler(req, res) {
  // Only allow POST requests to this API route
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Setup formidable to parse the incoming form data
  const form = new IncomingForm({
    uploadDir: path.join(process.cwd(), 'public', 'schoolimages'), // Temporary upload location
    keepExtensions: true, // Keep the original file extension (e.g., .jpg, .png)
    multiples: false, // Expect only a single file for the 'image' field
  });

  // 2. Ensure the 'public/schoolimages' directory exists to store images
  const uploadDir = path.join(process.cwd(), 'public', 'schoolimages');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true }); // Create directory if it doesn't exist
  }

  // Variable to store the final image path in case of database error
  let imagePath = null;

  // 3. Parse the incoming request using formidable
  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error('Error parsing form:', err);
      return res.status(500).json({ message: 'Error processing form data.' });
    }

    try {
      // Extract text fields. Note: formidable returns field values as arrays, so we take the first element.
      const name = fields.name && fields.name[0];
      const address = fields.address && fields.address[0];
      const city = fields.city && fields.city[0];
      const state = fields.state && fields.state[0];
      const contact = fields.contact && fields.contact[0];
      const email_id = fields.email_id && fields.email_id[0];
      const schoolImage = files.image && files.image[0]; // Get the uploaded image file object

      // --- Basic Server-Side Validation ---
      if (!name || !address || !city || !state || !contact || !email_id) {
        // If an image was uploaded, delete its temporary file before sending error
        if (schoolImage && schoolImage.filepath) {
          fs.unlinkSync(schoolImage.filepath); // Remove the temporarily saved image
        }
        return res.status(400).json({ message: 'All required fields must be filled.' });
      }

      // Email format validation (simple regex)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email_id)) {
        if (schoolImage && schoolImage.filepath) {
          fs.unlinkSync(schoolImage.filepath);
        }
        return res.status(400).json({ message: 'Invalid email format.' });
      }

      // 4. Handle Image File (move from temp location and get public path)
      if (schoolImage) {
        const oldPath = schoolImage.filepath; // Path where formidable saved the temp file
        const originalFilename = schoolImage.originalFilename || `upload_${Date.now()}`;
        const fileExtension = path.extname(originalFilename);
        const baseFilename = path.basename(originalFilename, fileExtension);
        // Create a unique filename to prevent overwrites (e.g., "my-school-16789012345.jpg")
        const newFilename = `${baseFilename}-${Date.now()}${fileExtension}`;
        const newFullPath = path.join(uploadDir, newFilename); // Final destination for the image

        fs.renameSync(oldPath, newFullPath); // Rename/Move the file
        imagePath = `/schoolimages/${newFilename}`; // Store public path for the database
      }

      // 5. Insert data into MySQL database
      const [result] = await pool.execute(
        'INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, address, city, state, contact, imagePath, email_id]
      );

      // Send success response
      res.status(201).json({ message: 'School added successfully!', id: result.insertId });

    } catch (dbError) {
      console.error('Database error:', dbError);
      // If a database error occurs after the image was moved, clean up the image file
      if (imagePath && fs.existsSync(path.join(process.cwd(), 'public', imagePath))) {
        fs.unlinkSync(path.join(process.cwd(), 'public', imagePath));
      }
      // Handle specific MySQL error for duplicate email_id (if email_id is UNIQUE)
      if (dbError.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Email ID already exists for another school.' });
      }
      // Generic server error response
      res.status(500).json({ message: 'Failed to add school to database due to a server error.' });
    }
  });
}