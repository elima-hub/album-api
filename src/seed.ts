import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { DataSource } from "typeorm";
import { Foto } from "./fotos/entities/foto.entity.js";
import { Album } from "./albumes/entities/album.entity.js";
import { Etiqueta } from "./fotos/entities/etiqueta.entity.js";
import bcrypt from "bcryptjs";
import { Rol, Usuario } from "./fotos/entities/usuario.entity.js";

const app = await NestFactory.createApplicationContext(AppModule);
const ds = app.get(DataSource);

await ds.query (
    'TRUNCATE fotos_etiquetas, fotos, etiquetas, albumes RESTART IDENTITY CASCADE',
);

const usuariosRepo = ds.getRepository(Usuario);
if (!(await usuariosRepo.findOneBy({ email: 'admin@album.com' }))) {
    await usuariosRepo.save({
        nombre: 'Admin',
        email: 'admin@album.com',
        password: await bcrypt.hash('Admin12345', 10),
        rol: Rol.ADMIN,
    });
}

const albumes = await ds.getRepository(Album).save(
    ['Viajes', 'Guayaquil', 'Naturaleza'].map((nombre) => ({ nombre })),
);

const etiquetas = await ds.getRepository(Etiqueta).save(
    ['playa', 'ciudad', 'noche', 'cielo', 'montaña', 'río'].map((texto) => ({ texto })),
);

const azar = <T>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

for (let i=1; i <= 20; i++){
    await ds.getRepository(Foto).save({
        titulo: `Foto ${i}`,
        calificacion: Math.round(Math.random() * 50) /10,
        ruta: `https://picsum.photos/id/${i*10}/600/400`,
        album: azar(albumes),
        etiquetas: [...new Set([azar(etiquetas), azar(etiquetas)])],

});
}

console.log('Usuario admin@album.com / Admin12345');

await app.close();