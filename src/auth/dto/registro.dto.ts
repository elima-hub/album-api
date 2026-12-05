import { IsString, IsNotEmpty, MaxLength, IsEmail, MinLength } from "class-validator";

export class RegistroDto {
    @IsString() @IsNotEmpty({ message: 'El nombre es obligatorio' }) @MaxLength(80)
    nombre: string;

    @IsEmail({}, { message: 'El email no es válido' })
    email: string;

    @IsString() @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    password: string;
}