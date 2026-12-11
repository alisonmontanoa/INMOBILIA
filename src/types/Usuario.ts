export interface Usuario {
    id: string;
    nombre_completo: string;
    correo: string;
    rol: 'administrador' | 'invitado';
    fecha_creacion: string;
}