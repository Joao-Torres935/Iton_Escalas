import type { Workbook } from 'exceljs';

import type { ReportData } from '../domain/reportData';
import type { ReportFormat } from '../domain/report';

import {
  loadJustificationAttachment
} from './justificationStorage';


const RED = 'CF152D';
const DARK = '132840';
const WHITE = 'FFFFFF';


function formatDate(date: string): string {

  const [year, month, day] = date.split('-');

  return `${day}/${month}/${year}`;
}


function formatStatus(status: string): string {

  if (status === 'Falta injustificada') {
    return 'Falta não justificada';
  }

  return status;
}


function reportFilename(
  data: ReportData,
  extension: string
): string {

  return `ITON_Relatorio_${data.periodStart}_a_${data.periodEnd}.${extension}`;
}


function downloadFile(
  blob: Blob,
  filename: string
): void {

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}


const summaryHeaders = [
  'Funcionário',
  'Cargo',
  'Unidades',
  'Dias previstos',
  'Presenças registradas',
  'Presenças presumidas',
  'Faltas justificadas',
  'Faltas não justificadas',
  'Atestados',
  'Pendentes',
  'Jornadas futuras'
];


const detailHeaders = [
  'Funcionário',
  'Cargo',
  'Unidade',
  'Data',
  'Entrada prevista',
  'Saída prevista',
  'Registro',
  'Início da ausência',
  'Fim da ausência',
  'Justificativa',
  'Anexo'
];


function summaryRows(data: ReportData) {

  return data.summary.map(item => [
    item.employeeName,
    item.position,
    item.units.join(', '),
    item.plannedDays,
    item.presentDays,
    item.presumedPresenceDays,
    item.justifiedAbsenceDays,
    item.unjustifiedAbsenceDays,
    item.medicalCertificateDays,
    item.pendingDays,
    item.upcomingDays
  ]);
}

function detailOccurrences(data: ReportData) {

  return data.details.filter(item =>
    item.status === 'Falta justificada' ||
    item.status === 'Falta injustificada' ||
    item.status === 'Atestado médico'
  );

}

type ReportAttachmentImage = {
  dataUrl: string;
  extension: 'jpeg' | 'png';
  width: number;
  height: number;
};


async function loadReportImages(
  data: ReportData
): Promise<Map<string, ReportAttachmentImage>> {

  const images = new Map<string, ReportAttachmentImage>();

  for (const item of detailOccurrences(data)) {

    if (
      item.status !== 'Atestado médico' ||
      !item.attachmentId ||
      images.has(item.attachmentId)
    ) {
      continue;
    }

    const blob = await loadJustificationAttachment(
      item.attachmentId
    );

    if (!blob) {

      throw new Error(
        `Não foi possível localizar o atestado de ${item.employeeName}.`
      );

    }

    const extension =
      blob.type === 'image/png'
        ? 'png'
        : blob.type === 'image/jpeg'
          ? 'jpeg'
          : null;

    if (!extension) {

      throw new Error(
        'Formato de imagem do atestado inválido.'
      );

    }

    const dataUrl = await new Promise<string>(
      (resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => {

          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Falha ao ler a imagem.'));
          }

        };

        reader.onerror = () => {
          reject(new Error('Falha ao carregar o atestado.'));
        };

        reader.readAsDataURL(blob);

      }
    );

    const dimensions = await new Promise<{
      width: number;
      height: number;
    }>((resolve, reject) => {

      const image = new Image();

      image.onload = () => {

        resolve({
          width: image.naturalWidth,
          height: image.naturalHeight
        });

      };

      image.onerror = () => {
        reject(new Error('Imagem do atestado inválida.'));
      };

      image.src = dataUrl;

    });

    images.set(item.attachmentId, {
      dataUrl,
      extension,
      width: dimensions.width,
      height: dimensions.height
    });

  }

  return images;
}

function detailRows(data: ReportData) {

  return detailOccurrences(data).map(item => [
    item.employeeName,
    item.position,
    item.unit,
    formatDate(item.date),
    item.plannedStart,
    item.plannedEnd,
    formatStatus(item.status),
    item.absenceStart || '—',
    item.absenceEnd || '—',
    item.justification || '—',
    item.hasAttachment ? 'Disponível no sistema' : '—'
  ]);
}


function createWorksheet(
  workbook: Workbook,
  name: string,
  data: ReportData,
  headers: string[],
  widths: number[],
  rows: (string | number)[][]
) {

  const sheet = workbook.addWorksheet(name);

  widths.forEach((width, index) => {
    sheet.getColumn(index + 1).width = width;
  });


  sheet.mergeCells(1, 1, 1, headers.length);

  const title = sheet.getCell('A1');

  title.value = `ITON Escalas | ${name}`;

  title.font = {
    bold: true,
    size: 18,
    color: { argb: `FF${WHITE}` }
  };

  title.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: `FF${DARK}` }
  };

  title.alignment = {
    vertical: 'middle',
    horizontal: 'left'
  };

  sheet.getRow(1).height = 36;


  sheet.mergeCells(2, 1, 2, headers.length);

  sheet.getCell('A2').value =
    `Período: ${formatDate(data.periodStart)} a ${formatDate(data.periodEnd)}`;

  sheet.getRow(2).height = 24;


  sheet.mergeCells(3, 1, 3, headers.length);

  sheet.getCell('A3').value =
    `Solicitado por: ${data.requestedBy}`;

  sheet.getRow(3).height = 24;


  const header = sheet.addRow(headers);

  header.height = 36;

  header.eachCell(cell => {

    cell.font = {
      bold: true,
      color: { argb: `FF${WHITE}` }
    };

    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${RED}` }
    };

    cell.alignment = {
      vertical: 'middle',
      horizontal: 'center',
      wrapText: true
    };

  });


  rows.forEach((values, index) => {

    const row = sheet.addRow(values);

    row.height = 24;

    row.eachCell(cell => {

      cell.alignment = {
        vertical: 'middle',
        wrapText: true
      };

      if (index % 2 === 0) {

        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF2F4F7' }
        };

      }

      cell.border = {
        bottom: {
          style: 'thin',
          color: { argb: 'FFE1E5EA' }
        }
      };

    });

    if (name === 'Detalhamento') {

      const justification = String(values[9] ?? '');

      const lines = justification
        .split(/\r?\n/)
        .reduce(
          (total, line) =>
            total + Math.max(1, Math.ceil(line.length / 45)),
          0
        );

      row.height = Math.min(
        409,
        Math.max(24, lines * 16)
      );
    }

  });


  sheet.views = [
    {
      state: 'frozen',
      ySplit: 4
    }
  ];


  sheet.autoFilter = {
    from: {
      row: 4,
      column: 1
    },
    to: {
      row: 4,
      column: headers.length
    }
  };

  return sheet;
}


async function exportExcel(
  data: ReportData
): Promise<void> {

  const { default: ExcelJS } = await import('exceljs');

  const workbook = new ExcelJS.Workbook();

    workbook.creator = 'ITON Escalas';
  workbook.created = new Date();

  createWorksheet(
    workbook,
    'Resumo',
    data,
    summaryHeaders,
    [26, 22, 30, 14, 18, 18, 20, 14, 14, 16],
    summaryRows(data)
  );

  const detailSheet = createWorksheet(
    workbook,
    'Detalhamento',
    data,
    detailHeaders,
    [26, 22, 20, 15, 16, 16, 24, 18, 18, 50, 65],
    detailRows(data)
  );

  const images = await loadReportImages(data);

  const occurrences = detailOccurrences(data);

  for (const [index, item] of occurrences.entries()) {

    if (item.status !== 'Atestado médico') {
      continue;
    }

    const rowNumber = index + 5;

    if (!item.attachmentId) {

      detailSheet.getCell(rowNumber, 11).value =
        'Sem imagem anexada';

      continue;
    }

    const image = images.get(item.attachmentId);

    if (!image) {
      throw new Error('Imagem do atestado indisponível.');
    }

    const scale = Math.min(
      1,
      420 / image.width,
      460 / image.height
    );

    const width = Math.max(
      1,
      Math.round(image.width * scale)
    );

    const height = Math.max(
      1,
      Math.round(image.height * scale)
    );

    const imageId = workbook.addImage({
      base64: image.dataUrl,
      extension: image.extension
    });

    const row = detailSheet.getRow(rowNumber);

    row.height = Math.max(
      row.height ?? 24,
      (height + 18) * 0.75
    );

    detailSheet.getCell(rowNumber, 11).value = '';

    detailSheet.addImage(imageId, {

      tl: {
        col: 10.05,
        row: rowNumber - 1 + 0.03
      },

      ext: {
        width,
        height
      },

      editAs: 'oneCell'

    });

  }

  const buffer = await workbook.xlsx.writeBuffer();

  const bytes = new Uint8Array(buffer.byteLength);

  bytes.set(new Uint8Array(buffer));

  const blob = new Blob(
    [bytes.buffer],
    {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    }
  );

  downloadFile(
    blob,
    reportFilename(data, 'xlsx')
  );

}


async function exportPdf(
  data: ReportData
): Promise<void> {

  const { jsPDF } = await import('jspdf');

  const { default: autoTable } =
    await import('jspdf-autotable');


  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });


  function drawHeader(section: string) {

    doc.setFillColor(19, 40, 64);

    doc.rect(
      0,
      0,
      doc.internal.pageSize.getWidth(),
      13,
      'F'
    );

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');

    doc.text(
      `ITON Escalas | ${section}`,
      10,
      9
    );

    doc.setTextColor(19, 40, 64);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    doc.text(
      `Período: ${formatDate(data.periodStart)} a ${formatDate(data.periodEnd)}`,
      10,
      20
    );

    doc.text(
      `Solicitado por: ${data.requestedBy}`,
      10,
      26
    );
  }


  autoTable(doc, {

    head: [summaryHeaders],

    body: summaryRows(data),

    startY: 32,

    margin: {
      top: 32,
      left: 10,
      right: 10,
      bottom: 14
    },

    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: 'linebreak'
    },

    headStyles: {
      fillColor: [207, 21, 45],
      textColor: [255, 255, 255]
    },

    alternateRowStyles: {
      fillColor: [242, 244, 247]
    },

    showHead: 'everyPage',

    didDrawPage: () => {
      drawHeader('Resumo');
    }

  });


  doc.addPage();


  autoTable(doc, {

    head: [[
      'Funcionário',
      'Unidade',
      'Data',
      'Jornada prevista',
      'Registro',
      'Horário da ausência',
      'Justificativa',
      'Anexo'
    ]],

    body: detailOccurrences(data).map(item => [

      item.employeeName,
      item.unit,
      formatDate(item.date),

      `${item.plannedStart} - ${item.plannedEnd}`,

      formatStatus(item.status),

      item.absenceStart && item.absenceEnd
        ? `${item.absenceStart} - ${item.absenceEnd}`
        : '—',

      item.justification || '—',

      item.status === 'Atestado médico'
        ? item.attachmentId
          ? 'Imagem ao final'
          : 'Sem imagem anexada'
        : '—'

    ]),

    startY: 32,

    margin: {
      top: 32,
      left: 10,
      right: 10,
      bottom: 14
    },

    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: 'linebreak'
    },

    headStyles: {
      fillColor: [207, 21, 45],
      textColor: [255, 255, 255]
    },

    alternateRowStyles: {
      fillColor: [242, 244, 247]
    },

    columnStyles: {
      6: { cellWidth: 65 }
    },

    showHead: 'everyPage',

    rowPageBreak: 'avoid',

    didDrawPage: () => {
      drawHeader('Detalhamento');
    }

  });

    const images = await loadReportImages(data);

  for (const item of detailOccurrences(data)) {

    if (
      item.status !== 'Atestado médico' ||
      !item.attachmentId
    ) {
      continue;
    }

    const image = images.get(item.attachmentId);

    if (!image) {
      throw new Error('Imagem do atestado indisponível.');
    }

    doc.addPage('a4', 'portrait');

    drawHeader('Detalhamento | Atestado médico');

    doc.setTextColor(19, 40, 64);

    doc.setFontSize(11);

    doc.text(
      `Funcionário: ${item.employeeName}`,
      10,
      35
    );

    doc.text(
      `Data da ocorrência: ${formatDate(item.date)}`,
      10,
      41
    );

    const pageWidth =
      doc.internal.pageSize.getWidth();

    const pageHeight =
      doc.internal.pageSize.getHeight();

    const availableWidth = pageWidth - 20;

    const availableHeight = pageHeight - 65;

    const scale = Math.min(
      availableWidth / image.width,
      availableHeight / image.height
    );

    const width = image.width * scale;

    const height = image.height * scale;

    const x = (pageWidth - width) / 2;

    doc.addImage(
      image.dataUrl,

      image.extension === 'png'
        ? 'PNG'
        : 'JPEG',

      x,
      48,
      width,
      height
    );

  }

  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {

    doc.setPage(page);

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);

    doc.text(
      `ITON Escalas | Documento confidencial`,
      10,
      doc.internal.pageSize.getHeight() - 7
    );

    doc.text(
      `Página ${page} de ${pageCount}`,
      doc.internal.pageSize.getWidth() - 10,
      doc.internal.pageSize.getHeight() - 7,
      { align: 'right' }
    );

  }


  doc.save(
    reportFilename(data, 'pdf')
  );

}


export async function exportReport(
  data: ReportData,
  format: ReportFormat
): Promise<void> {

  if (format === 'Excel') {
    await exportExcel(data);
    return;
  }

  if (format === 'PDF') {
    await exportPdf(data);
    return;
  }

  throw new Error('Formato de relatório inválido.');
}