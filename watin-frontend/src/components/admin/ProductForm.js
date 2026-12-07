'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/Providers';
import { apiGet, apiPost, apiPatch } from '@/lib/api';
import { PlusIcon, TrashIcon } from '@/components/Icons';
import { useToast } from '@/context/ToastContext';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

// قائمة الألوان الجاهزة
const PRESET_COLORS = [
  { hex: '#000000', nameAr: 'أسود', nameEn: 'Black' },
  { hex: '#FFFFFF', nameAr: 'أبيض', nameEn: 'White' },
  { hex: '#F5F5DC', nameAr: 'بيج', nameEn: 'Beige' },
  { hex: '#FF0000', nameAr: 'أحمر', nameEn: 'Red' },
  { hex: '#0000FF', nameAr: 'أزرق', nameEn: 'Blue' },
  { hex: '#008000', nameAr: 'أخضر', nameEn: 'Green' },
  { hex: '#FFFF00', nameAr: 'أصفر', nameEn: 'Yellow' },
  { hex: '#800080', nameAr: 'بنفسجي', nameEn: 'Purple' },
  { hex: '#FFC0CB', nameAr: 'وردي', nameEn: 'Pink' },
  { hex: '#A52A2A', nameAr: 'بني', nameEn: 'Brown' },
  { hex: '#808080', nameAr: 'رمادي', nameEn: 'Gray' },
  { hex: '#FFA500', nameAr: 'برتقالي', nameEn: 'Orange' },
];

export default function ProductForm({ initialData = null, isEditing = false }) {
  const { t, pick } = useApp();
  const { addToast } = useToast();
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // حالة الفورم
  const [form, setForm] = useState({
    titleAr: initialData?.title?.ar || '', 
    titleEn: initialData?.title?.en || '',
    captionAr: initialData?.caption?.ar || '', 
    captionEn: initialData?.caption?.en || '',
    descriptionAr: initialData?.description?.ar || '', 
    descriptionEn: initialData?.description?.en || '',
    fabricAr: initialData?.fabric?.ar || '', 
    fabricEn: initialData?.fabric?.en || '',
    price: initialData?.price || '', 
    category: initialData?.category?._id || initialData?.category || '', 
    sizes: initialData?.sizes || [], 
    colors: initialData?.colors || [], 
    isPublished: initialData?.isPublished || false,
  });

  // حالة الصور
  const [existingImages, setExistingImages] = useState(initialData?.images || []);
  const [newImages, setNewImages] = useState([]);

  // حالة إضافة لون مخصص
  const [showCustomColor, setShowCustomColor] = useState(false);
  const [newColor, setNewColor] = useState({ hex: '#000000', nameAr: '', nameEn: '' });

  useEffect(() => {
    apiGet('/admin/categories').then(res => {
      setCategories(res.categories);
      if (!isEditing && res.categories.length > 0 && !form.category) {
        setForm(f => ({ ...f, category: res.categories[0]._id }));
      }
    }).catch(console.error);
  }, [isEditing]);

  const toggleSize = (size) => {
    setForm(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size) ? prev.sizes.filter(s => s !== size) : [...prev.sizes, size]
    }));
  };

  // إضافة لون جاهز
  const addPresetColor = (color) => {
    // نتأكد إنه مش مضاف قبل كده
    if (form.colors.some(c => c.hex.toLowerCase() === color.hex.toLowerCase())) return;
    setForm(prev => ({ ...prev, colors: [...prev.colors, color] }));
  };

  // إضافة لون مخصص
  const addCustomColor = () => {
    if (!newColor.hex || !newColor.nameAr) {
      addToast('الرجاء اختيار اللون وكتابة اسمه');
      return;
    }
    setForm(prev => ({ ...prev, colors: [...prev.colors, newColor] }));
    setNewColor({ hex: '#000000', nameAr: '', nameEn: '' });
    setShowCustomColor(false);
  };

  const removeColor = (index) => {
    setForm(prev => ({ ...prev, colors: prev.colors.filter((_, i) => i !== index) }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setNewImages(prev => [...prev, ...files]);
  };

  const removeNewImage = (index) => setNewImages(prev => prev.filter((_, i) => i !== index));
  
  const removeExistingImage = (key) => {
    setExistingImages(prev => prev.filter(img => img.key !== key));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.titleAr || !form.price || !form.category) {
      addToast('الرجاء ملء الحقول الأساسية');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      
      const payload = {
        title: { ar: form.titleAr, en: form.titleEn },
        caption: { ar: form.captionAr, en: form.captionEn },
        description: { ar: form.descriptionAr, en: form.descriptionEn },
        fabric: { ar: form.fabricAr, en: form.fabricEn },
        price: Number(form.price),
        category: form.category,
        sizes: form.sizes,
        colors: form.colors,
        isPublished: form.isPublished,
      };

      if (isEditing) {
        const removedKeys = initialData.images.filter(img => !existingImages.find(e => e.key === img.key)).map(img => img.key);
        if (removedKeys.length > 0) payload.removeImages = removedKeys;
      }
      
      formData.append('data', JSON.stringify(payload));
      newImages.forEach(img => formData.append('images', img));

      if (isEditing) {
        await apiPatch(`/admin/products/${initialData._id}`, formData);
        addToast('تم تعديل المنتج بنجاح!');
      } else {
        await apiPost('/admin/products', formData);
        addToast('تم إضافة المنتج بنجاح!');
      }
      router.push('/admin/products');
    } catch (err) {
      addToast(err.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      
      {/* 1. المعلومات الأساسية */}
      <section className="rounded-2xl border border-line p-6 space-y-4 bg-white">
        <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2">المعلومات الأساسية</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">الاسم (عربي) *</label>
            <input required value={form.titleAr} onChange={e => setForm({...form, titleAr: e.target.value})} className="field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">الاسم (إنجليزي)</label>
            <input value={form.titleEn} onChange={e => setForm({...form, titleEn: e.target.value})} className="field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">السعر *</label>
            <input required type="number" min="0" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">التصنيف *</label>
            <select required value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="field">
              {categories.map(c => <option key={c._id} value={c._id}>{pick(c.name)}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">وصف مختصر (عربي)</label>
              <input value={form.captionAr} onChange={e => setForm({...form, captionAr: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">وصف مختصر (إنجليزي)</label>
              <input value={form.captionEn} onChange={e => setForm({...form, captionEn: e.target.value})} className="field" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">الخامة (عربي)</label>
              <input value={form.fabricAr} onChange={e => setForm({...form, fabricAr: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">الخامة (إنجليزي)</label>
              <input value={form.fabricEn} onChange={e => setForm({...form, fabricEn: e.target.value})} className="field" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">الوصف الكامل (عربي)</label>
              <textarea rows={3} value={form.descriptionAr} onChange={e => setForm({...form, descriptionAr: e.target.value})} className="field rounded-2xl" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">الوصف الكامل (إنجليزي)</label>
              <textarea rows={3} value={form.descriptionEn} onChange={e => setForm({...form, descriptionEn: e.target.value})} className="field rounded-2xl" />
            </div>
          </div>
      </section>

      {/* 2. المقاسات */}
      <section className="rounded-2xl border border-line p-6 bg-white">
        <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2 mb-4">المقاسات المتوفرة</h2>
        <div className="flex flex-wrap gap-2">
          {SIZES.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => toggleSize(s)}
              className={`px-4 py-2 rounded-md border text-sm transition-colors ${form.sizes.includes(s) ? 'bg-brand-900 text-white border-brand-900' : 'bg-white text-ink border-line hover:border-brand-300'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* 3. الألوان (جديد) */}
      <section className="rounded-2xl border border-line p-6 bg-white">
        <div className="flex justify-between items-center border-b border-line pb-2 mb-4">
          <h2 className="text-lg font-medium text-brand-900">الألوان المتوفرة</h2>
          <button type="button" onClick={() => setShowCustomColor(!showCustomColor)} className="text-sm font-medium text-brand-500 hover:text-brand-700 flex items-center gap-1">
            <PlusIcon width={16} height={16} /> لون مخصص
          </button>
        </div>

        {/* الألوان المضافة حالياً */}
        <div className="flex flex-wrap gap-3 mb-6">
          {form.colors.length === 0 && <p className="text-sm text-muted">لم يتم إضافة ألوان بعد.</p>}
          {form.colors.map((c, i) => (
            <div key={i} className="flex items-center gap-2 rounded-full border border-line p-1 px-3 bg-brand-50">
              <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
              <span className="text-sm font-medium">{pick({ ar: c.nameAr, en: c.nameEn }) || c.hex}</span>
              <button type="button" onClick={() => removeColor(i)} className="text-muted hover:text-red-500 ms-1"><TrashIcon width={14} height={14} /></button>
            </div>
          ))}
        </div>

        {/* إضافة لون مخصص */}
        {showCustomColor && (
          <div className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-brand-200 p-4 bg-brand-50">
            <div>
              <label className="mb-1 block text-xs font-medium">اللون</label>
              <input type="color" value={newColor.hex} onChange={e => setNewColor({...newColor, hex: e.target.value})} className="h-10 w-20 rounded cursor-pointer border border-line" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">اسم اللون (عربي) *</label>
              <input value={newColor.nameAr} onChange={e => setNewColor({...newColor, nameAr: e.target.value})} className="field py-1.5" placeholder="مثال: كحلي" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">اسم اللون (إنجليزي)</label>
              <input value={newColor.nameEn} onChange={e => setNewColor({...newColor, nameEn: e.target.value})} className="field py-1.5" placeholder="Navy" />
            </div>
            <button type="button" onClick={addCustomColor} className="btn btn-primary btn-sm mb-0.5">إضافة</button>
          </div>
        )}

        {/* شبكة الألوان الجاهزة */}
        <p className="text-sm font-medium text-muted mb-3">اختر من الألوان الجاهزة (اضغط للإضافة):</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {PRESET_COLORS.map(c => {
            const isSelected = form.colors.some(col => col.hex.toLowerCase() === c.hex.toLowerCase());
            return (
              <button
                key={c.hex}
                type="button"
                onClick={() => addPresetColor(c)}
                disabled={isSelected}
                className={`flex items-center gap-2 rounded-lg border p-2 text-sm text-start transition-colors ${isSelected ? 'border-brand-500 bg-brand-50 opacity-50 cursor-not-allowed' : 'border-line hover:border-brand-300 hover:bg-brand-50'}`}
              >
                <span className="h-6 w-6 flex-shrink-0 rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
                <span className="truncate">{c.nameAr}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. الصور */}
      <section className="rounded-2xl border border-line p-6 bg-white">
        <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2 mb-4">صور المنتج</h2>
        
        <div className="mb-4 flex flex-wrap gap-4">
          {existingImages.map((img, i) => (
            <div key={img.key || i} className="relative h-24 w-20 rounded-lg overflow-hidden border border-line group">
              <img src={img.url} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => removeExistingImage(img.key)} className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <TrashIcon width={20} height={20} />
              </button>
            </div>
          ))}
          {newImages.map((img, i) => (
            <div key={i} className="relative h-24 w-20 rounded-lg overflow-hidden border border-line group">
              <img src={URL.createObjectURL(img)} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => removeNewImage(i)} className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <TrashIcon width={20} height={20} />
              </button>
            </div>
          ))}
        </div>
        
        <input
          type="file" multiple accept="image/jpeg,image/png,image/webp"
          onChange={handleImageUpload}
          className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-brand-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-200"
        />
      </section>

      {/* 5. النشر */}
      <section className="flex items-center justify-between rounded-2xl border border-line p-6 bg-brand-50">
        <div>
          <h2 className="font-medium text-brand-900">حالة النشر</h2>
          <p className="text-sm text-muted">عند التفعيل، سيظهر المنتج للزوار مباشرة.</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" checked={form.isPublished} onChange={e => setForm({...form, isPublished: e.target.checked})} className="sr-only peer" />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500"></div>
        </label>
      </section>

      <div className="flex justify-end pt-4">
        <button type="submit" disabled={loading} className="btn btn-primary px-12 py-3 text-lg">
          {loading ? 'جاري الحفظ...' : t('admin.save')}
        </button>
      </div>
    </form>
  );
}