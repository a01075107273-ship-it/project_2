import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { AssetCategory, ExcelImportRow, Item } from '../types';
import {
  FileSpreadsheet,
  UploadCloud,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Sparkles,
  FileCheck,
  Filter,
  Check,
  AlertCircle
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const ExcelBulkUpload: React.FC = () => {
  const { items, bulkImportItems, setActiveTab } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [parsedRows, setParsedRows] = useState<ExcelImportRow[]>([]);
  const [filterView, setFilterView] = useState<'ALL' | 'VALID' | 'ERROR'>('ALL');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: boolean; count: number } | null>(null);

  // Validate rows against DB and formatting rules
  const validateRows = (rawRows: any[]): ExcelImportRow[] => {
    const existingAssetCodes = new Set(items.map((i) => i.assetCode.toUpperCase()));
    const seenInFileCodes = new Set<string>();

    return rawRows.map((raw, index) => {
      const rowNum = index + 1;
      const errors: string[] = [];

      const rawCode = (raw['자산번호'] || raw.assetCode || '').toString().trim();
      const rawName = (raw['품목명'] || raw.name || '').toString().trim();
      const rawCat = (raw['카테고리'] || raw.category || '').toString().trim().toUpperCase();
      const rawLoc = (raw['보관위치'] || raw.location || '').toString().trim();
      const rawSpec = (raw['규격'] || raw.spec || '').toString().trim();
      const rawQty = Number(raw['수량'] || raw.quantity) || 1;
      const rawUnit = (raw['단위'] || raw.unit || 'EA').toString().trim();
      const rawBarcode = (raw['바코드'] || raw.barcode || '').toString().trim();

      // Normalize Category
      let category: AssetCategory = 'ASSET';
      if (rawCat.includes('시약') || rawCat === 'REAGENT') category = 'REAGENT';
      else if (rawCat.includes('전자기기') || rawCat.includes('IT') || rawCat === 'ELECTRONICS') category = 'ELECTRONICS';
      else if (rawCat.includes('샘플') || rawCat.includes('소모') || rawCat === 'SAMPLE_CONSUMABLE') category = 'SAMPLE_CONSUMABLE';
      else if (rawCat.includes('자산') || rawCat === 'ASSET') category = 'ASSET';
      else {
        errors.push(`유효하지 않은 카테고리('${rawCat}'): 시약/전자기기/자산/샘플 중 하나여야 합니다.`);
      }

      // Check 1: Mandatory Asset Code
      if (!rawCode) {
        errors.push('필수값 누락: 자산번호(assetCode)가 비어있습니다.');
      } else {
        const upperCode = rawCode.toUpperCase();
        // Check duplicate with DB
        if (existingAssetCodes.has(upperCode)) {
          errors.push(`[자산번호 중복] 사내 DB에 이미 등록된 자산번호입니다 (${rawCode}).`);
        }
        // Check duplicate within the same excel file
        if (seenInFileCodes.has(upperCode)) {
          errors.push(`[파일 내 중복] 엑셀 파일 내 다른 행과 자산번호가 중복됩니다 (${rawCode}).`);
        }
        seenInFileCodes.add(upperCode);
      }

      // Check 2: Mandatory Name
      if (!rawName) {
        errors.push('필수값 누락: 품목명(name)이 비어있습니다.');
      }

      // Check 3: Mandatory Location
      if (!rawLoc) {
        errors.push('필수값 누락: 보관위치(location)가 비어있습니다.');
      }

      // Check 4: Quantity validation
      if (rawQty <= 0) {
        errors.push('수량 오류: 수량은 1 이상이어야 합니다.');
      }

      return {
        rowNum,
        assetCode: rawCode || `TEMP-${rowNum}`,
        name: rawName,
        category,
        location: rawLoc,
        spec: rawSpec || '표준',
        quantity: rawQty,
        unit: rawUnit,
        barcode: rawBarcode,
        hasBarcode: category !== 'SAMPLE_CONSUMABLE',
        casNo: (raw['CAS번호'] || raw.casNo || '').toString().trim(),
        msdsGrade: (raw['MSDS등급'] || raw.msdsGrade || '일반 시약').toString().trim(),
        storageTemp: (raw['보관온도'] || raw.storageTemp || '상온(15~25℃)').toString().trim(),
        serialNumber: (raw['시리얼번호'] || raw.serialNumber || '').toString().trim(),
        manufacturer: (raw['제조사'] || raw.manufacturer || '').toString().trim(),
        errors,
        isValid: errors.length === 0,
      };
    });
  };

  // Handle actual file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rawJson = XLSX.utils.sheet_to_json(ws);

        const validated = validateRows(rawJson);
        setParsedRows(validated);
        setImportResult(null);
      } catch (error) {
        alert('엑셀 파일 분석 중 오류가 발생했습니다. 올바른 형식의 XLSX 또는 CSV 파일인지 확인해주세요.');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Load Pre-built Test Dataset (Contains valid rows + duplicate code row + missing required row for quick PRD validation demo!)
  const handleLoadDemoDataset = () => {
    const demoRaw = [
      {
        '카테고리': '시약',
        '자산번호': 'REA-2026-0099',
        '품목명': '메탄올 (Methanol, Anhydrous 99.8%)',
        '보관위치': '제1연구동 302호 위험물보관함 D-02',
        '규격': '4.0 L / HPLC Grade',
        '수량': 4,
        '단위': 'Bottle',
        '바코드': 'BC88090010099',
        'CAS번호': '67-56-1',
        'MSDS등급': '1급 위험물',
        '보관온도': '상온(15~25℃)',
      },
      {
        '카테고리': '전자기기',
        '자산번호': 'ELC-2026-0888',
        '품목명': '임베디드 로직 분석기 (Saleae Logic Pro 16)',
        '보관위치': 'HW계측실 캐비닛 B-1',
        '규격': '16ch 500MS/s USB Logic Analyzer',
        '수량': 2,
        '단위': '대',
        '바코드': 'BC88090020888',
        '시리얼번호': 'SN-SAL-2026-0888K',
      },
      {
        // ERROR ROW 1: Duplicate Asset Code with existing DB (REA-2026-0041)
        '카테고리': '시약',
        '자산번호': 'REA-2026-0041', // DUPLICATE!
        '품목명': '아세토니트릴 추가 재고 (중복 오류 테스트 행)',
        '보관위치': '제1연구동 302호 화학시약장 A-03',
        '규격': '4.0 L',
        '수량': 2,
        '단위': 'Bottle',
        '바코드': 'BC88090010041',
      },
      {
        '카테고리': '연구자산',
        '자산번호': 'AST-2026-0771',
        '품목명': '정밀 분석용 전자저울 (Mettler Toledo 0.1mg)',
        '보관위치': '화학합성실 칭량대 W-1',
        '규격': 'Max 220g / d=0.1mg',
        '수량': 1,
        '단위': '대',
        '바코드': 'BC88090030771',
        '제조사': 'Mettler Toledo',
      },
      {
        // ERROR ROW 2: Missing Required Name & Location
        '카테고리': '전자기기',
        '자산번호': 'ELC-2026-0999',
        '품목명': '', // MISSING NAME!
        '보관위치': '', // MISSING LOCATION!
        '규격': '미지정',
        '수량': 1,
        '단위': '대',
      },
      {
        '카테고리': '샘플',
        '자산번호': 'SMP-2026-1102',
        '품목명': '항체 결합 친화도 테스트용 단백질 시편',
        '보관위치': '초저온 보관실 LN2 Tank-1',
        '규격': '1.5 mL Microtube',
        '수량': 20,
        '단위': 'Tube',
      },
    ];

    const validated = validateRows(demoRaw);
    setParsedRows(validated);
    setImportResult(null);
  };

  // Download Standard Template Excel File
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        '카테고리': '시약',
        '자산번호': 'REA-2026-EX01',
        '품목명': '염산 (Hydrochloric Acid 37%)',
        '보관위치': '제1연구동 302호 산저장고 A-1',
        '규격': '2.5 L / 순도 37%',
        '수량': 2,
        '단위': 'Bottle',
        '바코드': 'BC88090019999',
        'CAS번호': '7647-01-0',
        'MSDS등급': '3급 유독물',
        '보관온도': '상온(15~25℃)',
      },
      {
        '카테고리': '전자기기',
        '자산번호': 'ELC-2026-EX02',
        '품목명': '고성능 워크스테이션',
        '보관위치': 'SW개발실 4층 서버룸',
        '규격': 'Intel i9 / 128GB RAM',
        '수량': 1,
        '단위': '대',
        '바코드': 'BC88090029999',
        '시리얼번호': 'SN-WS-2026-01',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '자산일괄등록양식');
    XLSX.writeFile(wb, '사내자산_시약_일괄등록_표준양식.xlsx');
  };

  // Execute Bulk Import for Valid Rows (PRD 4.1: Normal data registered first, avoiding full rollback!)
  const handleImportValidRows = () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      alert('등록 가능한 정상 데이터 행이 없습니다. 오류를 수정한 후 등록해주세요.');
      return;
    }

    setIsImporting(true);

    const itemsToCreate: Omit<Item, 'id' | 'createdAt'>[] = validRows.map((r) => ({
      assetCode: r.assetCode,
      name: r.name,
      category: r.category,
      hasBarcode: r.hasBarcode,
      barcode: r.barcode || (r.hasBarcode ? `BC880900${Math.floor(10000 + Math.random() * 90000)}` : undefined),
      location: r.location,
      currentStatus: 'AVAILABLE',
      spec: r.spec,
      quantity: r.quantity,
      unit: r.unit,
      reagentMeta: r.category === 'REAGENT' ? {
        casNo: r.casNo,
        msdsGrade: (r.msdsGrade as any) || '일반 시약',
        storageTemp: (r.storageTemp as any) || '상온(15~25℃)',
        isHazardous: r.msdsGrade?.includes('위험물') || r.msdsGrade?.includes('유독물'),
      } : undefined,
      electronicsMeta: r.category === 'ELECTRONICS' ? {
        serialNumber: r.serialNumber,
        installedSecuritySw: true,
      } : undefined,
      assetMeta: r.category === 'ASSET' ? {
        manufacturer: r.manufacturer,
        acquiredDate: new Date().toISOString().slice(0, 10),
      } : undefined,
      sampleMeta: r.category === 'SAMPLE_CONSUMABLE' ? {
        sampleBatchNo: `BATCH-IMPORT-${r.rowNum}`,
        isDisposable: true,
        disposalMethod: '규격 폐기 준수',
      } : undefined,
    }));

    const res = bulkImportItems(itemsToCreate);
    setIsImporting(false);
    setImportResult({ success: true, count: res.count });

    // Remove imported valid rows, leave only error rows for editing
    setParsedRows((prev) => prev.filter((r) => !r.isValid));
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const errorCount = parsedRows.filter((r) => !r.isValid).length;

  const displayedRows = parsedRows.filter((r) => {
    if (filterView === 'VALID') return r.isValid;
    if (filterView === 'ERROR') return !r.isValid;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-black text-white px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest">
              BATCH_INGESTION
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black font-display flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-black" />
              엑셀 품목 일괄 등록 및 유효성 검증
            </h2>
          </div>
          <p className="text-xs font-mono font-bold text-neutral-600 uppercase mt-1">
            PARSER · DUPLICATE ISOLATION · PARTIAL BATCH REGISTRATION (PRD 4.1)
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleDownloadTemplate}
            className="px-3.5 py-2 bg-white hover:bg-neutral-100 text-black text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-1.5"
          >
            <Download className="w-4 h-4 text-black" />
            표준 엑셀 양식 다운로드 (.xlsx)
          </button>
          <button
            onClick={handleLoadDemoDataset}
            className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-black" />
            검증 테스트용 샘플 엑셀 불러오기
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {importResult && (
        <div className="p-4 bg-yellow-400 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black text-yellow-400 border border-black flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase font-display text-black">
                정상 데이터 {importResult.count}건 일괄 등록 완료 (BATCH_SUCCESS)
              </h4>
              <p className="text-xs font-mono text-neutral-900 mt-0.5">
                사내 자산 및 시약 목록에 즉시 반영되었습니다. 품목 관리 탭에서 확인할 수 있습니다.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('items')}
            className="px-3.5 py-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors"
          >
            자산 목록 확인하기
          </button>
        </div>
      )}

      {/* Upload Dropzone */}
      <div className="bg-neutral-100 border-2 border-dashed border-black p-8 text-center transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileUpload}
          className="hidden"
        />
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 bg-black text-white border-2 border-black flex items-center justify-center mx-auto shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase font-display text-black">
              엑셀(XLSX) 또는 CSV 파일 업로드
            </h3>
            <p className="text-xs font-mono text-neutral-600 mt-1">
              파일을 여기로 드래그하거나 아래 버튼을 클릭하여 선택하세요.
            </p>
          </div>
          <div className="flex justify-center gap-2 pt-1 flex-wrap">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors"
            >
              내 PC에서 파일 선택
            </button>
            <button
              onClick={handleLoadDemoDataset}
              className="px-4 py-2 bg-white hover:bg-neutral-100 text-black text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors"
            >
              오류 테스트 데이터 자동 입력
            </button>
          </div>
        </div>
      </div>

      {/* Validation Result Box */}
      {parsedRows.length > 0 && (
        <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden space-y-4 p-5">
          {/* Summary & Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-black">
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-black" />
              <h3 className="text-sm font-black uppercase font-display tracking-tight text-black">
                데이터 유효성 검증 결과 (총 {parsedRows.length}행)
              </h3>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setFilterView('ALL')}
                className={`px-3 py-1 text-xs font-black uppercase border-2 transition-colors ${
                  filterView === 'ALL' ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black border-black hover:bg-neutral-100'
                }`}
              >
                전체 ({parsedRows.length})
              </button>
              <button
                onClick={() => setFilterView('VALID')}
                className={`px-3 py-1 text-xs font-black uppercase border-2 transition-colors flex items-center gap-1 ${
                  filterView === 'VALID' ? 'bg-yellow-400 text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black border-black hover:bg-neutral-100'
                }`}
              >
                <Check className="w-3 h-3" />
                정상 데이터만 ({validCount})
              </button>
              <button
                onClick={() => setFilterView('ERROR')}
                className={`px-3 py-1 text-xs font-black uppercase border-2 transition-colors flex items-center gap-1 ${
                  filterView === 'ERROR' ? 'bg-rose-600 text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black border-black hover:bg-neutral-100'
                }`}
              >
                <AlertCircle className="w-3 h-3" />
                오류 행만 ({errorCount})
              </button>
            </div>
          </div>

          {/* Action Bar */}
          <div className="bg-neutral-100 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-black">
            <div className="text-xs font-mono font-bold text-black">
              <span className="bg-yellow-400 px-1.5 py-0.5 border border-black uppercase">정상 {validCount}건</span>{' '}
              <span className="bg-rose-500 text-white px-1.5 py-0.5 border border-black uppercase ml-1">오류 {errorCount}건</span>
              <span className="text-neutral-600 ml-2 hidden sm:inline">
                (PRD 요구사항: 오류 행이 있어도 정상 데이터는 즉시 우선 등록 가능합니다.)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setParsedRows([])}
                className="px-3 py-1.5 bg-white border-2 border-black hover:bg-neutral-100 text-black text-xs font-black uppercase transition-colors"
              >
                초기화
              </button>
              <button
                onClick={handleImportValidRows}
                disabled={validCount === 0 || isImporting}
                className="px-4 py-1.5 bg-black hover:bg-neutral-800 disabled:bg-neutral-300 disabled:text-neutral-500 text-white text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                정상 데이터 {validCount}건 우선 일괄 등록
              </button>
            </div>
          </div>

          {/* Validation Table with Red Highlights on Error rows */}
          <div className="overflow-x-auto border-2 border-black">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-200 text-black font-mono font-black border-b-2 border-black uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 text-center">행번호</th>
                  <th className="py-2.5 px-3">검증 상태</th>
                  <th className="py-2.5 px-3">자산관리번호</th>
                  <th className="py-2.5 px-3">품목명</th>
                  <th className="py-2.5 px-3">카테고리</th>
                  <th className="py-2.5 px-3">보관위치</th>
                  <th className="py-2.5 px-3">수량</th>
                  <th className="py-2.5 px-3">검증 피드백 및 오류 상세 (Validation Reason)</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-neutral-200">
                {displayedRows.map((row) => (
                  <tr
                    key={row.rowNum}
                    className={`transition-colors ${
                      row.isValid
                        ? 'bg-white hover:bg-yellow-50/50'
                        : 'bg-rose-50 hover:bg-rose-100'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-neutral-600">
                      {row.rowNum}
                    </td>

                    {/* Status Badge */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {row.isValid ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-black uppercase bg-yellow-400 text-black border border-black">
                          <CheckCircle2 className="w-3 h-3 text-black" />
                          정상 (VALID)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-black uppercase bg-rose-600 text-white border border-black animate-pulse shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                          <XCircle className="w-3 h-3 text-white" />
                          오류 (ERROR)
                        </span>
                      )}
                    </td>

                    {/* Asset Code */}
                    <td className="py-2.5 px-3 font-mono font-black uppercase">
                      <span className={row.errors.some((e) => e.includes('자산번호')) ? 'text-rose-600 underline font-black' : 'text-black'}>
                        {row.assetCode}
                      </span>
                    </td>

                    {/* Name */}
                    <td className="py-2.5 px-3 font-black uppercase text-black">
                      {row.name ? (
                        row.name
                      ) : (
                        <span className="text-rose-600 font-bold italic">[품목명 누락]</span>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 border border-black bg-white text-black text-[10px] font-mono font-bold">
                        {row.category}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-2.5 px-3 font-mono">
                      {row.location ? (
                        row.location
                      ) : (
                        <span className="text-rose-600 font-bold italic">[위치 누락]</span>
                      )}
                    </td>

                    {/* Quantity */}
                    <td className="py-2.5 px-3 font-mono font-bold">
                      {row.quantity} {row.unit}
                    </td>

                    {/* Error Reasons */}
                    <td className="py-2.5 px-3">
                      {row.isValid ? (
                        <span className="text-black font-mono font-bold flex items-center gap-1 text-[11px]">
                          ✓ 등록 준비 완료 (READY)
                        </span>
                      ) : (
                        <div className="space-y-1">
                          {row.errors.map((err, errIdx) => (
                            <div
                              key={errIdx}
                              className="text-rose-700 font-mono font-bold flex items-start gap-1 text-[11px]"
                            >
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                              <span>{err}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
