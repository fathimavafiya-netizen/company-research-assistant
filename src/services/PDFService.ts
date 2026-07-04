import { generatePdfBuffer } from '@/lib/pdf';
import { CompanyInfo } from '@/types';

export class PDFService {
  async generateBase64(data: CompanyInfo): Promise<string> {
    try {
      console.log('PDFService: Generating PDF buffer server-side');
      const buffer = await generatePdfBuffer(data);
      return buffer.toString('base64');
    } catch (error: any) {
      console.error('PDFService failed to compile report:', error);
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }
}
export const pdfService = new PDFService();
