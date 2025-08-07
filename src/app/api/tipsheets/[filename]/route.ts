import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs/promises';
import * as path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = params.filename;
    
    // Security: Prevent directory traversal
    if (filename.includes('..') || filename.includes('/')) {
      return new NextResponse('Invalid filename', { status: 400 });
    }
    
    // Only allow PDF files
    if (!filename.endsWith('.pdf')) {
      return new NextResponse('Only PDF files are allowed', { status: 400 });
    }
    
    const filePath = path.join(
      process.cwd(),
      'src/data/knowledge/templates',
      filename
    );
    
    try {
      const fileBuffer = await fs.readFile(filePath);
      
      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `inline; filename="${filename}"`,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } catch (error) {
      return new NextResponse('File not found', { status: 404 });
    }
  } catch (error) {
    console.error('Error serving tip sheet:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}