import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Item, AssetCategory, ItemStatus } from '../types';
import {
  Boxes,
  Search,
  Filter,
  Plus,
  Tag,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Laptop,
  FlaskConical,
  Microscope,
  Package,
  CheckCircle2,
  Clock,
  X,
  Trash2,
  Eye,
  Info
} from 'lucide-react';

export const ItemCatalog: React.FC = () => {
  const { items, addItem, deleteItem, setSelectedItemForModal, currentUser, setActiveTab } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [detailItem, setDetailItem] = useState<Item | null>(null);

  // New Item Form State with dynamic fields
  const [newCategory, setNewCategory] = useState<AssetCategory>('REAGENT');
  const [newAssetCode, setNewAssetCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newSpec, setNewSpec] = useState('');
  const [newQuantity, setNewQuantity] = useState(1);
  const [newUnit, setNewUnit] = useState('EA');
  const [newHasBarcode, setNewHasBarcode] = useState(true);
  const [newBarcode, setNewBarcode] = useState('');

  // Category Metas
  const [newCasNo, setNewCasNo] = useState('');
  const [newMsdsGrade, setNewMsdsGrade] = useState<'1급 위험물' | '2급 위험물' | '3급 유독물' | '일반 시약'>('일반 시약');
  const [newStorageTemp, setNewStorageTemp] = useState<'-20℃ 냉동' | '4℃ 냉장' | '상온(15~25℃)' | '암소 보관'>('상온(15~25℃)');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newIsHazardous, setNewIsHazardous] = useState(false);

  const [newSerialNumber, setNewSerialNumber] = useState('');
  const [newMacAddress, setNewMacAddress] = useState('');
  const [newOsSpec, setNewOsSpec] = useState('');

  const [newManufacturer, setNewManufacturer] = useState('');
  const [newDeptInCharge, setNewDeptInCharge] = useState('');

  const [newBatchNo, setNewBatchNo] = useState('');
  const [newDisposalMethod, setNewDisposalMethod] = useState('');

  // Filtered items
  const filteredItems = items.filter((item) => {
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
    if (selectedStatus !== 'ALL' && item.currentStatus !== selectedStatus) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchCode = item.assetCode.toLowerCase().includes(q);
      const matchBarcode = item.barcode?.toLowerCase().includes(q);
      const matchLocation = item.location.toLowerCase().includes(q);
      const matchCas = item.reagentMeta?.casNo?.toLowerCase().includes(q);
      const matchSn = item.electronicsMeta?.serialNumber?.toLowerCase().includes(q);
      return matchName || matchCode || matchBarcode || matchLocation || matchCas || matchSn;
    }
    return true;
  });

  const handleOpenAddModal = (cat: AssetCategory = 'REAGENT') => {
    setNewCategory(cat);
    const prefix = cat === 'REAGENT' ? 'REA' : cat === 'ELECTRONICS' ? 'ELC' : cat === 'ASSET' ? 'AST' : 'SMP';
    const randomCode = `${prefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setNewAssetCode(randomCode);
    setNewName('');
    setNewLocation('');
    setNewSpec('');
    setNewQuantity(1);
    setNewUnit(cat === 'REAGENT' ? 'Bottle' : cat === 'ELECTRONICS' ? '대' : cat === 'ASSET' ? '대' : 'Tube');
    setNewHasBarcode(cat !== 'SAMPLE_CONSUMABLE');
    setNewBarcode(cat !== 'SAMPLE_CONSUMABLE' ? `BC880900${Math.floor(10000 + Math.random() * 90000)}` : '');
    setIsAddModalOpen(true);
  };

  const handleCreateItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetCode || !newName) return;

    const newItem: Omit<Item, 'id' | 'createdAt'> = {
      assetCode: newAssetCode.trim(),
      name: newName.trim(),
      category: newCategory,
      hasBarcode: newHasBarcode,
      barcode: newHasBarcode ? (newBarcode || `BC880900${Math.floor(10000 + Math.random() * 90000)}`) : undefined,
      location: newLocation || '기본 보관실',
      currentStatus: 'AVAILABLE',
      spec: newSpec || '표준 규격',
      quantity: Number(newQuantity) || 1,
      unit: newUnit || 'EA',
      reagentMeta: newCategory === 'REAGENT' ? {
        casNo: newCasNo,
        msdsGrade: newMsdsGrade,
        storageTemp: newStorageTemp,
        expiryDate: newExpiryDate || '2027-12-31',
        isHazardous: newIsHazardous,
      } : undefined,
      electronicsMeta: newCategory === 'ELECTRONICS' ? {
        serialNumber: newSerialNumber,
        macAddress: newMacAddress,
        installedSecuritySw: true,
        osSpec: newOsSpec,
      } : undefined,
      assetMeta: newCategory === 'ASSET' ? {
        manufacturer: newManufacturer,
        acquiredDate: new Date().toISOString().slice(0, 10),
        departmentInCharge: newDeptInCharge || currentUser.department,
      } : undefined,
      sampleMeta: newCategory === 'SAMPLE_CONSUMABLE' ? {
        sampleBatchNo: newBatchNo || `BATCH-2026-${Math.floor(100 + Math.random() * 900)}`,
        isDisposable: true,
        disposalMethod: newDisposalMethod || '규격 폐기 절차 준수',
      } : undefined,
    };

    addItem(newItem);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-black text-white px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest">
              CATALOG_CORE
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black font-display flex items-center gap-2">
              <Boxes className="w-6 h-6 text-black" />
              사내 시약·자산·전자기기 목록
            </h2>
          </div>
          <p className="text-xs font-mono font-bold text-neutral-600 uppercase mt-1">
            CATEGORY DYNAMIC METADATA · CODE128 LABEL PRINTER · REAL-TIME INVENTORY TRACKING
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setActiveTab('excel_upload')}
            className="px-4 py-2.5 bg-white hover:bg-neutral-100 text-black text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-1.5"
          >
            엑셀 대량 업로드
          </button>
          <button
            onClick={() => handleOpenAddModal('REAGENT')}
            className="px-4 py-2.5 bg-black hover:bg-neutral-800 text-white text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-yellow-400" />
            신규 품목 직접 등록
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-5 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: '전체 품목', icon: Boxes },
            { id: 'REAGENT', label: '시약 (위험물/MSDS)', icon: FlaskConical },
            { id: 'ELECTRONICS', label: 'IT/전자기기 (S/N)', icon: Laptop },
            { id: 'ASSET', label: '연구/일반자산', icon: Microscope },
            { id: 'SAMPLE_CONSUMABLE', label: '샘플/소모품 (미부착)', icon: Package },
          ].map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            const count = cat.id === 'ALL' ? items.length : items.filter((i) => i.category === cat.id).length;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 text-xs font-black uppercase tracking-tight flex items-center gap-2 border-2 transition-all ${
                  isSelected
                    ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-neutral-100 hover:bg-neutral-200 text-black border-black'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 font-black border ${
                  isSelected ? 'bg-yellow-400 text-black border-black' : 'bg-white text-black border-black'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Status Filter */}
        <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t-2 border-black">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-black absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="품목명, 자산번호, 바코드, 보관위치, 시리얼번호, CAS No. 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-14 py-2 text-xs font-medium bg-white border-2 border-black text-black focus:outline-hidden focus:bg-neutral-50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black text-xs font-mono font-bold uppercase"
              >
                CLEAR
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-black" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-xs bg-white border-2 border-black px-3 py-2 font-mono font-black uppercase text-black focus:outline-hidden"
            >
              <option value="ALL">전체 상태 (ALL STATUS)</option>
              <option value="AVAILABLE">보관중 (반출가능)</option>
              <option value="CHECKED_OUT">반출중 (운용중)</option>
              <option value="OVERDUE">기한 초과 (미반납)</option>
              <option value="CONSUMED">소모/종결</option>
              <option value="FORCE_CLOSED">관리자 종결</option>
            </select>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-200 text-black font-mono font-black border-b-2 border-black uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4">자산번호 / 바코드</th>
                <th className="py-3 px-4">품목명 / 규격</th>
                <th className="py-3 px-4">카테고리</th>
                <th className="py-3 px-4">카테고리별 특화 메타데이터 (PRD)</th>
                <th className="py-3 px-4">보관 위치</th>
                <th className="py-3 px-4">수량</th>
                <th className="py-3 px-4">현재 상태</th>
                <th className="py-3 px-4 text-right">라벨/관리</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-neutral-200">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500 font-mono font-bold uppercase text-xs">
                    검색 조건에 일치하는 품목이 존재하지 않습니다.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-50 transition-colors">
                    {/* Asset Code & Barcode */}
                    <td className="py-3 px-4">
                      <div className="font-mono font-black text-black text-xs">{item.assetCode}</div>
                      {item.hasBarcode && item.barcode ? (
                        <div className="text-[10px] font-mono font-bold text-black flex items-center gap-1 mt-0.5 bg-yellow-400 px-1.5 py-0.2 border border-black inline-flex">
                          <Tag className="w-3 h-3" />
                          {item.barcode}
                        </div>
                      ) : (
                        <span className="text-[10px] font-mono font-bold text-neutral-600 flex items-center gap-0.5 mt-0.5">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          바코드 미부착
                        </span>
                      )}
                    </td>

                    {/* Name & Spec */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-black text-black uppercase line-clamp-1">{item.name}</div>
                      <div className="text-[11px] font-mono text-neutral-600 font-medium line-clamp-1">{item.spec}</div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-black uppercase bg-neutral-100 text-black border border-black">
                        {item.category === 'REAGENT' && <FlaskConical className="w-3 h-3" />}
                        {item.category === 'ELECTRONICS' && <Laptop className="w-3 h-3" />}
                        {item.category === 'ASSET' && <Microscope className="w-3 h-3" />}
                        {item.category === 'SAMPLE_CONSUMABLE' && <Package className="w-3 h-3" />}
                        {item.category === 'REAGENT' ? '시약' :
                         item.category === 'ELECTRONICS' ? '전자기기' :
                         item.category === 'ASSET' ? '연구자산' : '샘플/소모품'}
                      </span>
                    </td>

                    {/* Dynamic Attributes */}
                    <td className="py-3 px-4">
                      {item.category === 'REAGENT' && item.reagentMeta && (
                        <div className="space-y-0.5 text-[11px]">
                          <div className="flex items-center gap-1.5">
                            {item.reagentMeta.isHazardous ? (
                              <span className="px-1.5 py-0.2 bg-rose-600 text-white font-mono text-[9px] font-black uppercase flex items-center gap-0.5 border border-black">
                                <Flame className="w-2.5 h-2.5" /> 위험물 ({item.reagentMeta.msdsGrade})
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.2 bg-neutral-100 text-black font-mono text-[9px] font-bold border border-black">
                                {item.reagentMeta.msdsGrade || '일반'}
                              </span>
                            )}
                            <span className="text-black font-mono font-bold">CAS: {item.reagentMeta.casNo || '-'}</span>
                          </div>
                          <div className="text-neutral-600 text-[10px] font-mono font-bold">
                            보관: <strong className="text-black">{item.reagentMeta.storageTemp}</strong> · 유효: {item.reagentMeta.expiryDate || '-'}
                          </div>
                        </div>
                      )}

                      {item.category === 'ELECTRONICS' && item.electronicsMeta && (
                        <div className="space-y-0.5 text-[11px]">
                          <div className="text-black font-mono font-black">
                            S/N: {item.electronicsMeta.serialNumber || '-'}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-600">
                            <span className="flex items-center gap-0.5 text-black font-bold">
                              <ShieldCheck className="w-3 h-3 text-emerald-600" /> DLP 보안탑재
                            </span>
                            <span>MAC: {item.electronicsMeta.macAddress || '-'}</span>
                          </div>
                        </div>
                      )}

                      {item.category === 'ASSET' && item.assetMeta && (
                        <div className="space-y-0.5 text-[11px]">
                          <div className="text-black font-black uppercase">
                            {item.assetMeta.manufacturer} ({item.assetMeta.modelName || '-'})
                          </div>
                          <div className="text-[10px] font-mono text-neutral-600">
                            담당: {item.assetMeta.departmentInCharge || '공용'} · 취득: {item.assetMeta.acquiredDate || '-'}
                          </div>
                        </div>
                      )}

                      {item.category === 'SAMPLE_CONSUMABLE' && item.sampleMeta && (
                        <div className="space-y-0.5 text-[11px]">
                          <div className="text-black font-mono font-black">
                            배치: {item.sampleMeta.sampleBatchNo}
                          </div>
                          <div className="text-[10px] font-mono text-neutral-600">
                            폐기: {item.sampleMeta.disposalMethod || '단회 소모'}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4 text-black font-bold max-w-[160px] truncate">
                      {item.location}
                    </td>

                    {/* Quantity */}
                    <td className="py-3 px-4 font-mono font-black text-black">
                      {item.quantity} {item.unit}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-black uppercase border border-black ${
                        item.currentStatus === 'AVAILABLE' ? 'bg-emerald-500 text-white' :
                        item.currentStatus === 'CHECKED_OUT' ? 'bg-black text-white' :
                        item.currentStatus === 'OVERDUE' ? 'bg-rose-600 text-white animate-pulse' :
                        item.currentStatus === 'CONSUMED' ? 'bg-purple-600 text-white' :
                        'bg-neutral-200 text-black'
                      }`}>
                        {item.currentStatus === 'AVAILABLE' ? '보관중' :
                         item.currentStatus === 'CHECKED_OUT' ? '반출중' :
                         item.currentStatus === 'OVERDUE' ? '기한초과' :
                         item.currentStatus === 'CONSUMED' ? '소모종결' : '관리자종결'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedItemForModal(item)}
                          className="p-1.5 text-black hover:bg-neutral-200 border border-black transition-colors"
                          title="바코드 라벨 인쇄"
                        >
                          <Tag className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDetailItem(item)}
                          className="p-1.5 text-black hover:bg-neutral-200 border border-black transition-colors"
                          title="상세 정보"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {currentUser.role === 'ADMIN' && (
                          <button
                            onClick={() => {
                              if (window.confirm(`[${item.assetCode}] ${item.name} 품목을 삭제하시겠습니까?`)) {
                                deleteItem(item.id);
                              }
                            }}
                            className="p-1.5 text-rose-700 hover:bg-rose-100 border border-black transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Item Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-2xl w-full overflow-hidden my-8">
            <div className="bg-black text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-yellow-400" />
                <h3 className="font-black text-base uppercase font-display tracking-tight">신규 자산·시약 등록 (NEW ITEM)</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-white hover:text-yellow-400 transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateItemSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Category Selector */}
              <div>
                <label className="block text-xs font-mono font-black uppercase text-black mb-1.5">
                  품목 카테고리 (CATEGORY_SELECT) *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'REAGENT', label: '시약', icon: FlaskConical },
                    { id: 'ELECTRONICS', label: 'IT/전자기기', icon: Laptop },
                    { id: 'ASSET', label: '연구자산', icon: Microscope },
                    { id: 'SAMPLE_CONSUMABLE', label: '샘플/소모품', icon: Package },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleOpenAddModal(c.id as AssetCategory)}
                      className={`p-2.5 border-2 text-xs font-black uppercase flex items-center justify-center gap-1.5 transition-all ${
                        newCategory === c.id
                          ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                          : 'bg-white text-black border-black hover:bg-neutral-100'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Common Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    자산 관리 번호 (ASSET_CODE) *
                  </label>
                  <input
                    type="text"
                    value={newAssetCode}
                    onChange={(e) => setNewAssetCode(e.target.value)}
                    required
                    className="w-full text-xs font-mono font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    품목명 (ITEM_NAME) *
                  </label>
                  <input
                    type="text"
                    placeholder="예: 아세토니트릴, MacBook Pro, 오실로스코프"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                    className="w-full text-xs font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    보관 위치 (LOCATION) *
                  </label>
                  <input
                    type="text"
                    placeholder="예: 제1연구동 302호 화학보관함 B-02"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    required
                    className="w-full text-xs font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    규격 / 사양 (SPEC)
                  </label>
                  <input
                    type="text"
                    placeholder="예: 4.0 L / 99.9%, 16인치 M3 Max"
                    value={newSpec}
                    onChange={(e) => setNewSpec(e.target.value)}
                    className="w-full text-xs px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    수량 / 단위 (QTY / UNIT)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      value={newQuantity}
                      onChange={(e) => setNewQuantity(Number(e.target.value))}
                      className="w-1/2 text-xs font-mono font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                    />
                    <input
                      type="text"
                      placeholder="단위 (Bottle, 대, EA)"
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      className="w-1/2 text-xs font-bold px-3 py-2 border-2 border-black bg-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase text-black mb-1">
                    바코드 번호 (BARCODE)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="바코드 번호 (생략 시 자동 생성)"
                      value={newBarcode}
                      onChange={(e) => setNewBarcode(e.target.value)}
                      disabled={!newHasBarcode}
                      className="w-full text-xs font-mono font-bold px-3 py-2 border-2 border-black bg-white disabled:bg-neutral-200 focus:outline-hidden"
                    />
                  </div>
                  <label className="flex items-center gap-2 mt-1.5 text-xs font-bold text-black cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newHasBarcode}
                      onChange={(e) => setNewHasBarcode(e.target.checked)}
                      className="w-4 h-4 border-2 border-black accent-black"
                    />
                    실물 바코드 라벨 부착 품목 (CODE128)
                  </label>
                </div>
              </div>

              {/* Dynamic Sub-Form per PRD Category */}
              <div className="pt-4 border-t-2 border-black">
                <h4 className="text-xs font-mono font-black uppercase text-black mb-2 flex items-center gap-1 bg-neutral-100 p-2 border border-black">
                  <Info className="w-3.5 h-3.5" />
                  {newCategory === 'REAGENT' ? '시약·화학물질 특화 정보 (MSDS/HAZMAT)' :
                   newCategory === 'ELECTRONICS' ? 'IT·전자기기 특화 정보 (SERIAL/DLP)' :
                   newCategory === 'ASSET' ? '연구·일반자산 특화 정보 (ASSET_META)' : '샘플·소모품 특화 정보 (SAMPLE_META)'}
                </h4>

                {newCategory === 'REAGENT' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-neutral-50 border-2 border-black">
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">CAS 번호</label>
                      <input
                        type="text"
                        placeholder="예: 75-05-8"
                        value={newCasNo}
                        onChange={(e) => setNewCasNo(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">MSDS 위험물 등급</label>
                      <select
                        value={newMsdsGrade}
                        onChange={(e: any) => setNewMsdsGrade(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black font-bold"
                      >
                        <option value="일반 시약">일반 시약</option>
                        <option value="1급 위험물">1급 위험물 (인화성/폭발성)</option>
                        <option value="2급 위험물">2급 위험물 (가연성/산화성)</option>
                        <option value="3급 유독물">3급 유독물 (독성/부식성)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">보관 온도 조건</label>
                      <select
                        value={newStorageTemp}
                        onChange={(e: any) => setNewStorageTemp(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black font-bold"
                      >
                        <option value="상온(15~25℃)">상온(15~25℃)</option>
                        <option value="4℃ 냉장">4℃ 냉장</option>
                        <option value="-20℃ 냉동">-20℃ 냉동</option>
                        <option value="암소 보관">암소 보관</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">유효 기한</label>
                      <input
                        type="date"
                        value={newExpiryDate}
                        onChange={(e) => setNewExpiryDate(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black font-mono font-bold"
                      />
                    </div>
                  </div>
                )}

                {newCategory === 'ELECTRONICS' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-neutral-50 border-2 border-black">
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">시리얼 번호 (S/N)</label>
                      <input
                        type="text"
                        placeholder="예: SN-TEK-2026-9921"
                        value={newSerialNumber}
                        onChange={(e) => setNewSerialNumber(e.target.value)}
                        className="w-full text-xs font-mono font-bold px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">MAC 주소</label>
                      <input
                        type="text"
                        placeholder="예: 00:1A:2B:3C:4D:5E"
                        value={newMacAddress}
                        onChange={(e) => setNewMacAddress(e.target.value)}
                        className="w-full text-xs font-mono font-bold px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">운영체제 / 보안 SW 사양</label>
                      <input
                        type="text"
                        placeholder="예: Windows 11 Enterprise (DLP 보안탑재)"
                        value={newOsSpec}
                        onChange={(e) => setNewOsSpec(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                  </div>
                )}

                {newCategory === 'ASSET' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-neutral-50 border-2 border-black">
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">제조사 / 브랜드</label>
                      <input
                        type="text"
                        placeholder="예: Beckman Coulter, FLIR"
                        value={newManufacturer}
                        onChange={(e) => setNewManufacturer(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">관리 책임 부서</label>
                      <input
                        type="text"
                        placeholder="예: 바이오연구팀"
                        value={newDeptInCharge}
                        onChange={(e) => setNewDeptInCharge(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                  </div>
                )}

                {newCategory === 'SAMPLE_CONSUMABLE' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-neutral-50 border-2 border-black">
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">샘플 배치 번호</label>
                      <input
                        type="text"
                        placeholder="예: BATCH-CLINICAL-2026-01"
                        value={newBatchNo}
                        onChange={(e) => setNewBatchNo(e.target.value)}
                        className="w-full text-xs font-mono font-bold px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-black mb-1">소모 후 폐기 방식</label>
                      <input
                        type="text"
                        placeholder="예: 고온멸균 후 위탁소각"
                        value={newDisposalMethod}
                        onChange={(e) => setNewDisposalMethod(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border-2 border-black"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-black uppercase text-black bg-white hover:bg-neutral-100 border-2 border-black transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-black uppercase text-white bg-black hover:bg-neutral-800 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] transition-colors"
                >
                  품목 등록 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Item Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-in fade-in duration-200">
          <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-lg w-full overflow-hidden">
            <div className="bg-black text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
              <h3 className="font-black text-base uppercase font-display tracking-tight flex items-center gap-2">
                <Boxes className="w-5 h-5 text-yellow-400" />
                자산 상세 정보 (ITEM_DETAILS)
              </h3>
              <button
                onClick={() => setDetailItem(null)}
                className="text-white hover:text-yellow-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="flex justify-between items-start pb-3 border-b-2 border-black">
                <div>
                  <h4 className="text-lg font-black uppercase text-black">{detailItem.name}</h4>
                  <p className="font-mono text-black font-black bg-yellow-400 px-2 py-0.5 inline-block border border-black mt-1">
                    {detailItem.assetCode}
                  </p>
                </div>
                <span className="px-2.5 py-1 text-xs font-mono font-black uppercase bg-black text-white border border-black">
                  {detailItem.currentStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-neutral-100 p-4 border-2 border-black font-mono">
                <div><span className="text-neutral-500 font-bold">카테고리:</span> <strong className="text-black ml-1">{detailItem.category}</strong></div>
                <div><span className="text-neutral-500 font-bold">보관위치:</span> <strong className="text-black ml-1">{detailItem.location}</strong></div>
                <div><span className="text-neutral-500 font-bold">규격:</span> <strong className="text-black ml-1">{detailItem.spec}</strong></div>
                <div><span className="text-neutral-500 font-bold">수량:</span> <strong className="text-black ml-1">{detailItem.quantity} {detailItem.unit}</strong></div>
                <div><span className="text-neutral-500 font-bold">바코드:</span> <strong className="text-black ml-1">{detailItem.barcode || '미부착'}</strong></div>
                <div><span className="text-neutral-500 font-bold">등록일:</span> <strong className="text-black ml-1">{detailItem.createdAt}</strong></div>
              </div>

              {detailItem.reagentMeta && (
                <div className="p-3 bg-neutral-50 border-2 border-black space-y-1 font-mono text-xs">
                  <div className="font-black uppercase text-black mb-1">시약/위험물 세부정보</div>
                  <div>CAS No: <span className="font-bold">{detailItem.reagentMeta.casNo || '-'}</span></div>
                  <div>MSDS 등급: <span className="font-bold">{detailItem.reagentMeta.msdsGrade}</span></div>
                  <div>보관온도: <span className="font-bold">{detailItem.reagentMeta.storageTemp}</span></div>
                  <div>유통기한: <span className="font-bold">{detailItem.reagentMeta.expiryDate}</span></div>
                </div>
              )}

              {detailItem.electronicsMeta && (
                <div className="p-3 bg-neutral-50 border-2 border-black space-y-1 font-mono text-xs">
                  <div className="font-black uppercase text-black mb-1">IT/전자기기 세부정보</div>
                  <div>시리얼 번호: <span className="font-bold">{detailItem.electronicsMeta.serialNumber}</span></div>
                  <div>MAC: <span className="font-bold">{detailItem.electronicsMeta.macAddress}</span></div>
                  <div>OS/보안: <span className="font-bold">{detailItem.electronicsMeta.osSpec}</span></div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  onClick={() => {
                    setSelectedItemForModal(detailItem);
                    setDetailItem(null);
                  }}
                  className="px-4 py-2.5 bg-black hover:bg-neutral-800 text-white font-black uppercase text-xs border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-colors flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 text-yellow-400" />
                  바코드 라벨 인쇄
                </button>
                <button
                  onClick={() => setDetailItem(null)}
                  className="px-4 py-2.5 bg-white hover:bg-neutral-100 text-black border-2 border-black font-black uppercase text-xs transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
