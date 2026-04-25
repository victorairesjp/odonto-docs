import type {
  DocumentTemplate,
  PdfOptions,
} from '@/types';
import {
  TemplateInterpolator,
  type InterpolationResult,
  type TemplateData,
} from './TemplateInterpolator';

export interface GenerateInput {
  template: DocumentTemplate;
  data: TemplateData;
}

export interface GenerateResult {
  renderedBody: string;
  interpolation: InterpolationResult;
  pdfBlob: Blob;
}

export class DocumentGeneratorError extends Error {
  readonly missing: string[];
  constructor(message: string, missing: string[]) {
    super(message);
    this.name = 'DocumentGeneratorError';
    this.missing = missing;
  }
}

export class DocumentGeneratorService {
  async generate({ template, data }: GenerateInput): Promise<GenerateResult> {
    const interpolation = TemplateInterpolator.interpolate(
      template.body,
      data,
      template.variables,
    );

    if (interpolation.missingRequired.length > 0) {
      throw new DocumentGeneratorError(
        `Variáveis obrigatórias ausentes: ${interpolation.missingRequired.join(', ')}`,
        interpolation.missingRequired,
      );
    }

    const pdfBlob = await this.renderPdf(
      template.title,
      interpolation.output,
      template.pdf_options ?? {},
    );

    return { renderedBody: interpolation.output, interpolation, pdfBlob };
  }

  async renderFromRendered(title: string, renderedBody: string, opts: PdfOptions = {}): Promise<Blob> {
    return this.renderPdf(title, renderedBody, opts);
  }

  private async renderPdf(
    title: string,
    body: string,
    opts: PdfOptions,
  ): Promise<Blob> {
    const [{ default: pdfMake }, { default: pdfFonts }] = await Promise.all([
      import('pdfmake/build/pdfmake'),
      import('pdfmake/build/vfs_fonts'),
    ]);
    // pdfmake VFS bootstrap
    (pdfMake as unknown as { vfs: unknown }).vfs =
      (pdfFonts as unknown as { pdfMake?: { vfs: unknown }; vfs?: unknown })
        .pdfMake?.vfs ??
      (pdfFonts as unknown as { vfs: unknown }).vfs;

    const docDefinition = {
      pageSize: opts.pageSize ?? 'A4',
      pageMargins: opts.pageMargins ?? [40, 60, 40, 60],
      defaultStyle: { fontSize: opts.fontSize ?? 11 },
      header: opts.headerText
        ? { text: opts.headerText, alignment: 'center', margin: [0, 20, 0, 0] }
        : undefined,
      footer: opts.footerText
        ? (currentPage: number, pageCount: number) => ({
            text: `${opts.footerText} — ${currentPage}/${pageCount}`,
            alignment: 'center',
            margin: [0, 0, 0, 20],
            fontSize: 9,
          })
        : undefined,
      content: [
        { text: title, style: 'title' },
        ...DocumentGeneratorService.bodyToParagraphs(body),
      ],
      styles: {
        title: { fontSize: 16, bold: true, margin: [0, 0, 0, 16] },
      },
    };

    return new Promise<Blob>((resolve) => {
      (pdfMake as unknown as {
        createPdf: (def: unknown) => { getBlob: (cb: (b: Blob) => void) => void };
      })
        .createPdf(docDefinition)
        .getBlob((blob) => resolve(blob));
    });
  }

  private static bodyToParagraphs(body: string) {
    return body
      .split(/\n{2,}/)
      .map((p) => ({ text: p.trim(), margin: [0, 0, 0, 8] as [number, number, number, number] }));
  }
}

export const documentGenerator = new DocumentGeneratorService();
