import fs from 'fs';
import path from 'path';
import os from 'os';

export async function GET(request, { params }) {
  const { name } = params; // 'action' or 'detail'
  
  // Set up path to the AppData brain artifacts directory
  const artifactDir = path.join(
    os.homedir(),
    '.gemini',
    'antigravity-ide',
    'brain',
    '31a639db-8231-4344-b31f-668314a9e291'
  );

  try {
    if (!fs.existsSync(artifactDir)) {
      return new Response('Artifact directory not found', { status: 404 });
    }

    // List files and find the one that matches our target image prefix
    const files = fs.readdirSync(artifactDir);
    const prefix = name === 'action' ? 'scrambler_action_shot' : 'scrambler_studio_detail';
    const matchedFile = files.find(f => f.startsWith(prefix) && f.endsWith('.png'));

    if (!matchedFile) {
      return new Response('Gallery image not found', { status: 404 });
    }

    const filePath = path.join(artifactDir, matchedFile);
    const imageBuffer = fs.readFileSync(filePath);

    return new Response(imageBuffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    return new Response(`Error loading gallery image: ${error.message}`, { status: 500 });
  }
}
