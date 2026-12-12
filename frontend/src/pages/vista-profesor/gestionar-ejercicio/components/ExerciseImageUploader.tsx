import React, { useRef, useState } from 'react';
import { Button } from '../../../../components/Button/Button'; 
import { Input } from '../../../../components/Input/Input';
import { UploadIcon, TrashIcon } from '../../../../components/Icons';

interface ExerciseImageUploaderProps {
  imagenUrl: string
  onChangeImagen: (url: string) => void
}

export const ExerciseImageUploader: React.FC<ExerciseImageUploaderProps> = ({ imagenUrl, onChangeImagen }) => {
  const [dragActive, setDragActive] = useState<boolean>(false)
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido.')
      return
    }

    if (file.size > 500 * 1024) {
      alert('La imagen es muy pesada. Por favor, subí una imagen de menos de 500KB (o pegá una URL).')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (result) onChangeImagen(result)
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="form-group">
      <label className="field-label">
        <span>Imagen Ilustrativa</span>
      </label>

      <div
        className={`image-upload-box ${dragActive ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(true); }}
        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); }}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) handleFile(e.target.files[0])
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ color: 'var(--text-muted)' }}>
            <UploadIcon size={26} />
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
            Arrastra una imagen aquí o elige una opción abajo
          </p>
        </div>

        <div className="upload-actions">
          <Button
            variante="secundario"
            className="btn-upload-secondary"
            onClick={() => fileInputRef.current?.click()}
            icono={<UploadIcon size={16} />}
          >
            Subir desde PC
          </Button>

          <Button
            variante="secundario"
            className="btn-upload-secondary"
            onClick={() => setShowUrlInput(!showUrlInput)}
          >
            {showUrlInput ? 'Ocultar URL' : 'Pegar URL'}
          </Button>

          {imagenUrl && (
            <Button
              variante="secundario"
              className="btn-upload-secondary"
              style={{ color: '#ff6b6b', borderColor: 'var(--wine-red)' }}
              onClick={() => onChangeImagen('')}
              icono={<TrashIcon size={16} />}
            >
              Quitar
            </Button>
          )}
        </div>

        {showUrlInput && (
          <div style={{ marginTop: '0.85rem' }}>
            <Input
              label="URL de la imagen"
              type="url"
              placeholder="https://ejemplo.com/imagen.png"
              value={imagenUrl}
              onChange={(e) => onChangeImagen(e.target.value)}
              className="field-input"
            />
          </div>
        )}
      </div>
    </div>
  )
}