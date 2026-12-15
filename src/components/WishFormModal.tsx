import {
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  WISH_CATEGORIES,
  type PersonSummary,
  type Wish,
  type WishCategory,
  type WishFormInput,
} from '../types/wish';
import { validateImageFile, validateWishInput } from '../utils/validation';

interface WishFormModalProps {
  isOpen: boolean;
  editingWish: Wish | null;
  people: PersonSummary[];
  defaultPersonName?: string;
  onClose: () => void;
  onSubmit: (payload: {
    input: WishFormInput;
    photoFile: File | null;
    removePhoto: boolean;
    onUploadProgress: (pct: number) => void;
  }) => Promise<void>;
}

type PhotoMode = 'upload' | 'url';

export function WishFormModal({
  isOpen,
  editingWish,
  people,
  defaultPersonName = '',
  onClose,
  onSubmit,
}: WishFormModalProps) {
  const [personName, setPersonName] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WishCategory>('Otros');
  const [link, setLink] = useState('');
  const [description, setDescription] = useState('');
  const [photoMode, setPhotoMode] = useState<PhotoMode>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  const [errors, setErrors] = useState<Partial<Record<keyof WishFormInput | 'photo', string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingWish) {
      setPersonName(editingWish.personName);
      setTitle(editingWish.title);
      setCategory(editingWish.category);
      setLink(editingWish.link);
      setDescription(editingWish.description);
      setImageUrl(editingWish.imageUrl);
      setPhotoMode(
        editingWish.imageUrl && !editingWish.imageStoragePath ? 'url' : 'upload',
      );
      setPhotoFile(null);
      setRemovePhoto(false);
    } else {
      setPersonName(defaultPersonName);
      setTitle('');
      setCategory('Otros');
      setLink('');
      setDescription('');
      setImageUrl('');
      setPhotoMode('upload');
      setPhotoFile(null);
      setRemovePhoto(false);
    }

    setErrors({});
    setSubmitError(null);
    setUploadProgress(null);
  }, [isOpen, editingWish, defaultPersonName]);

  useEffect(() => {
    if (!photoFile) {
      setFilePreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(photoFile);
    setFilePreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photoFile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const activePreviewUrl =
    filePreviewUrl ?? (!removePhoto && imageUrl.trim() ? imageUrl.trim() : null);

  const handleSelectedFile = (file: File | null) => {
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      setErrors((prev) => ({ ...prev, photo: error }));
      return;
    }
    setErrors((prev) => ({ ...prev, photo: undefined }));
    setPhotoFile(file);
    setRemovePhoto(false);
    setPhotoMode('upload');
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleSelectedFile(event.target.files?.[0] ?? null);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleSelectedFile(event.dataTransfer.files?.[0] ?? null);
  };

  const handleClearPhoto = () => {
    setPhotoFile(null);
    setImageUrl('');
    setRemovePhoto(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const input: WishFormInput = {
      personName,
      title,
      description,
      link,
      imageUrl: photoMode === 'url' ? imageUrl : removePhoto ? '' : editingWish?.imageUrl ?? '',
      category,
    };

    const validation = validateWishInput(input);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setUploadProgress(photoFile ? 0 : null);

    try {
      await onSubmit({
        input,
        photoFile,
        removePhoto,
        onUploadProgress: (pct) => setUploadProgress(pct),
      });
      onClose();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No pudimos guardar el regalo. Intenta de nuevo.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
      setUploadProgress(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-form-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-xl sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <h2 id="wish-form-title" className="font-display text-xl font-bold text-stone-900">
              {editingWish ? 'Editar regalo' : 'Pedir un regalo para Navidad'}
            </h2>
            <p className="text-xs text-stone-500">
              Todos lo verán al instante en la lista compartida.
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="cursor-pointer rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label htmlFor="wish-person" className="block text-sm font-semibold text-stone-800">
              ¿Quién lo pide? <span className="text-red-600">*</span>
            </label>
            <input
              id="wish-person"
              type="text"
              list="existing-people-list"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Ej. María, Carlos, Papá..."
              maxLength={80}
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
            />
            <datalist id="existing-people-list">
              {people.map((p) => (
                <option key={p.personKey} value={p.personName} />
              ))}
            </datalist>

            {people.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-stone-400">Sugerencias:</span>
                {people.slice(0, 6).map((person) => (
                  <button
                    key={person.personKey}
                    type="button"
                    onClick={() => setPersonName(person.personName)}
                    className="cursor-pointer rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-xs font-medium text-stone-700 hover:border-red-200 hover:bg-red-50"
                  >
                    {person.personName}
                  </button>
                ))}
              </div>
            )}
            {errors.personName && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.personName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="wish-title" className="block text-sm font-semibold text-stone-800">
                ¿Qué regalo quieres? <span className="text-red-600">*</span>
              </label>
              <input
                id="wish-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Audífonos inalámbricos, Suéter tejido..."
                maxLength={120}
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
              />
              {errors.title && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="wish-category" className="block text-sm font-semibold text-stone-800">
                Categoría
              </label>
              <select
                id="wish-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as WishCategory)}
                className="mt-1.5 w-full cursor-pointer rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2.5 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
              >
                {WISH_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="wish-link" className="block text-sm font-semibold text-stone-800">
              Link del producto o tienda <span className="font-normal text-stone-400">(opcional)</span>
            </label>
            <div className="relative mt-1.5">
              <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="wish-link"
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://www.tienda.com/producto"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pr-3.5 pl-10 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
              />
            </div>
            {errors.link && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.link}</p>
            )}
          </div>

          <div>
            <label htmlFor="wish-description" className="block text-sm font-semibold text-stone-800">
              Detalles o notas <span className="font-normal text-stone-400">(talla, color, modelo...)</span>
            </label>
            <textarea
              id="wish-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Talla M, color verde pino o beige, cualquier marca similar..."
              maxLength={1000}
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.description}</p>
            )}
          </div>

          <div className="space-y-2.5 rounded-2xl border border-stone-200 bg-stone-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-stone-800">
                Foto del regalo <span className="font-normal text-stone-400">(opcional)</span>
              </span>
              <div className="inline-flex rounded-xl border border-stone-200 bg-white p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setPhotoMode('upload')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                    photoMode === 'upload'
                      ? 'bg-red-700 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Subir foto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoMode('url');
                    setPhotoFile(null);
                  }}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                    photoMode === 'url'
                      ? 'bg-red-700 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Pegar URL
                </button>
              </div>
            </div>

            {photoMode === 'upload' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-xl border-2 border-dashed p-4 text-center transition ${
                  isDragging
                    ? 'border-red-500 bg-red-50/60'
                    : 'border-stone-300 bg-white hover:border-stone-400'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer flex-col items-center gap-1.5 text-sm text-stone-600"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-700">
                    <Upload className="h-5 w-5" />
                  </span>
                  <span className="font-semibold text-stone-800">
                    {photoFile ? photoFile.name : 'Haz clic o arrastra una foto aquí'}
                  </span>
                  <span className="text-xs text-stone-400">JPG, PNG, WebP o GIF (máx. 5 MB)</span>
                </button>
              </div>
            ) : (
              <div>
                <div className="relative">
                  <ImagePlus className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setRemovePhoto(false);
                    }}
                    placeholder="https://ejemplo.com/imagen-del-regalo.jpg"
                    className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-stone-900 focus:border-red-600 focus:outline-none"
                  />
                </div>
                {errors.imageUrl && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.imageUrl}</p>
                )}
              </div>
            )}

            {errors.photo && (
              <p className="text-xs font-medium text-red-600">{errors.photo}</p>
            )}

            {activePreviewUrl && (
              <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-white">
                <img
                  src={activePreviewUrl}
                  alt="Vista previa del regalo"
                  className="max-h-48 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleClearPhoto}
                  className="absolute top-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded-full bg-stone-950/75 px-2.5 py-1 text-xs font-semibold text-white hover:bg-stone-950"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Quitar foto
                </button>
              </div>
            )}

            {uploadProgress !== null && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-stone-600">
                  <span>Subiendo foto...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-emerald-700 transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingWish ? 'Guardar cambios' : 'Subir regalo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
