import fs from 'fs';
import path from 'path';

export async function GET(request, { params }) {
  const { id } = params;
  
  // Extract number and sanitize
  const numericId = parseInt(id, 10);
  if (isNaN(numericId) || numericId < 1 || numericId > 297) {
    return new Response('Frame not found', { status: 404 });
  }

  // Format the file name with 3-digit zero-padding
  const paddedId = String(numericId).padStart(3, '0');
  const fileName = `ezgif-frame-${paddedId}.jpg`;
  
  // Resolve file path to the images directory
  const filePath = path.join(process.cwd(), 'ezgif-6de593f555635c29-jpg', fileName);

  try {
    if (!fs.existsSync(filePath)) {
      return new Response('Frame file not found on disk', { status: 404 });
    }

    const imageBuffer = fs.readFileSync(filePath);

    return new Response(imageBuffer, {
      headers: {
        'Content-Type': 'image/jpeg',
        // High-performance cache-control for scroll speed optimization
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    return new Response(`Error loading frame: ${error.message}`, { status: 500 });
  }
}
