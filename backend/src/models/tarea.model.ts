import mongoose, { Document, Schema, Types } from 'mongoose';

export type EstadoTarea = 'pendiente' | 'completada';
export type PrioridadTarea = 'baja' | 'media' | 'alta';

export interface ITarea extends Document {
  titulo: string;
  descripcion: string;
  estado: EstadoTarea;
  prioridad: PrioridadTarea;
  categoria: string;
  fechaLimite?: string;
  usuarioId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TareaSchema = new Schema<ITarea>(
  {
    titulo: {
      type: String,
      required: [true, 'El título de la tarea es obligatorio'],
      trim: true,
      minlength: [3, 'El título debe tener al menos 3 caracteres'],
      maxlength: [120, 'El título no puede superar 120 caracteres'],
    },
    descripcion: {
      type: String,
      trim: true,
      default: '',
      maxlength: [600, 'La descripción no puede superar 600 caracteres'],
    },
    estado: {
      type: String,
      enum: ['pendiente', 'completada'],
      default: 'pendiente',
    },
    prioridad: {
      type: String,
      enum: ['baja', 'media', 'alta'],
      default: 'media',
    },
    categoria: {
      type: String,
      trim: true,
      default: 'Personal',
    },
    fechaLimite: {
      type: String,
      default: '',
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'La tarea debe estar asociada a un usuario'],
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const TareaModel = mongoose.model<ITarea>('Tarea', TareaSchema);
