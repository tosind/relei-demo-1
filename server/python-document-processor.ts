import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface PythonProcessingResult {
  success: boolean;
  content?: {
    text: string;
    images: Array<{
      data: string;
      format: string;
      page?: number;
      slide?: number;
      index: number;
      analysis?: string;
      width?: number;
      height?: number;
    }>;
    metadata: {
      file_type: string;
      page_count?: number;
      slide_count?: number;
      image_count?: number;
      [key: string]: any;
    };
  };
  error?: string;
  file_path: string;
  extraction_method: string;
}

export class PythonDocumentProcessor {
  private pythonScriptPath: string;

  constructor() {
    this.pythonScriptPath = path.join(__dirname, 'python-processor.py');
  }

  async processDocument(filePath: string): Promise<PythonProcessingResult> {
    return new Promise((resolve, reject) => {
      // Verify file exists
      if (!fs.existsSync(filePath)) {
        resolve({
          success: false,
          error: `File not found: ${filePath}`,
          file_path: filePath,
          extraction_method: 'python_processor'
        });
        return;
      }

      // Spawn Python process
      const pythonProcess = spawn('python3', [this.pythonScriptPath, filePath], {
        env: {
          ...process.env,
          OPENAI_API_KEY: process.env.OPENAI_API_KEY,
          TOGETHER_API_KEY: process.env.TOGETHER_API_KEY
        }
      });

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('Python processor stderr:', stderr);
          resolve({
            success: false,
            error: `Python process failed with code ${code}: ${stderr}`,
            file_path: filePath,
            extraction_method: 'python_processor'
          });
          return;
        }

        try {
          const result = JSON.parse(stdout);
          resolve(result);
        } catch (parseError) {
          console.error('Failed to parse Python output:', stdout);
          resolve({
            success: false,
            error: `Failed to parse Python output: ${parseError}`,
            file_path: filePath,
            extraction_method: 'python_processor'
          });
        }
      });

      pythonProcess.on('error', (error) => {
        resolve({
          success: false,
          error: `Failed to start Python process: ${error.message}`,
          file_path: filePath,
          extraction_method: 'python_processor'
        });
      });
    });
  }

  async extractImagesOnly(filePath: string): Promise<Array<{
    data: string;
    format: string;
    analysis?: string;
    metadata: any;
  }>> {
    const result = await this.processDocument(filePath);
    
    if (!result.success || !result.content) {
      return [];
    }

    return result.content.images || [];
  }

  async extractTextOnly(filePath: string): Promise<string> {
    const result = await this.processDocument(filePath);
    
    if (!result.success || !result.content) {
      return '';
    }

    return result.content.text || '';
  }
}