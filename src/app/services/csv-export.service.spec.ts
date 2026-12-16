import { CsvExportService } from './csv-export.service';

describe('CsvExportService', () => {
  it('should generate UTF-8 BOM CSV with escaped quotes', () => {
    const service = new CsvExportService();
    const csv = service.generarContenidoCsv(['Código', 'Cliente'], [['AQ0001', 'Empresa "SAC"']]);

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"Código","Cliente"');
    expect(csv).toContain('"AQ0001","Empresa ""SAC"""');
  });
});
