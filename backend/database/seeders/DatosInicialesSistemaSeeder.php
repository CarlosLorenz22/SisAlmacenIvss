<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatosInicialesSistemaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Inserta datos iniciales del sistema:
     * - Roles de usuarios predeterminados
     * - Tipos de almacenes
     * - Almacén predeterminado del administrador
     * - 151 Instituciones de producción
     */
    public function run(): void
    {
        // ========================================
        // ROLES DE USUARIOS
        // ========================================
        $rolesExisten = DB::table('SECURITY.USUARIO_ALMACEN_ROLES')->count() > 0;
        
        if (!$rolesExisten) {
            $roles = [
                [1, 'ADMIN', 'Administrador del sistema'],
                [3, 'ENCARGADO DE ALMACEN GENERAL', 'Encargado de almacén general/principal'],
                [4, 'ENCARGADO DE INSTITUCION', 'Usuario asociado a institución de salud'],
                [5, 'ENCARGADO DE FARMACIA', 'Usuario encargado de farmacia dependiente de institución'],
            ];

            foreach ($roles as $rol) {
                DB::statement("
                    INSERT INTO SECURITY.USUARIO_ALMACEN_ROLES 
                    (ID_ROL, NOMBRE_ROL, DESCRIPCION, ESTATUS, FECHA_CREACION)
                    VALUES (?, ?, ?, 'A', SYSDATE)
                ", $rol);
            }
            
            $this->command->info('Roles de usuarios insertados correctamente.');
        } else {
            $this->command->info('Los roles de usuarios ya existen, omitiendo...');
        }

        // ========================================
        // TIPOS DE ALMACEN
        // ========================================
        $tiposExisten = DB::table('ALMACEN.TIPOS_ALMACEN')->count() > 0;
        
        if (!$tiposExisten) {
            $tipos = [
                [1, 'Admin', 'Administrador'],
                [2, 'Principal', 'Almacén principal'],
                [3, 'Secundario', 'Almacén secundario'],
            ];

            foreach ($tipos as $tipo) {
                DB::statement("
                    INSERT INTO ALMACEN.TIPOS_ALMACEN 
                    (ID_TIPO_ALMACEN, NOMBRE_TIPO, DESCRIPCION, ESTATUS, FECHA_CREACION)
                    VALUES (?, ?, ?, 'A', SYSDATE)
                ", $tipo);
            }
            
            $this->command->info('Tipos de almacén insertados correctamente.');
        } else {
            $this->command->info('Los tipos de almacén ya existen, omitiendo...');
        }

        $tiposProvedores = DB::table('ALMACEN.TIPOS_PROVEEDORES')->count() > 0;

        if (!$tiposProvedores) {
            $tiposProve = [
                [1, 'Nacional', 'Proveedor nacional'],
                [2, 'Internacional', 'Proveedor internacional'],
            ];

            foreach ($tiposProve as $tipo) {
                DB::statement("
                    INSERT INTO ALMACEN.TIPOS_PROVEEDORES 
                    (ID_TIPO_PROVEEDOR, NOMBRE_TIPO, DESCRIPCION, ESTATUS, FECHA_CREACION)
                    VALUES (?, ?, ?, 'A', SYSDATE)
                ", $tipo);
            }
            
            $this->command->info('Tipos de proveedores insertados correctamente.');
        }

        // =============================================
        // Almacén predeterminado para el administrador
        // =============================================
        $almacenAdminExiste = DB::table('ALMACEN.ALMACENES')
            ->where('id_almacen', 1)
            ->count() > 0;
            
        if (!$almacenAdminExiste) {
            DB::statement("
                INSERT INTO ALMACEN.ALMACENES 
                (ID_ALMACEN, NOMBRE_ALMACEN, FK_ID_TIPO, STATUS, FECHA_CREACION)
                VALUES (1, 'Almacén Administrador', 1, 'A', SYSDATE)
            ");
            
            $this->command->info('Almacén del administrador insertado correctamente.');
        } else {
            $this->command->info('El almacén del administrador ya existe, omitiendo...');
        }

        // ========================================
        // USUARIO ADMINISTRADOR
        // ========================================
        $adminExiste = DB::table('SECURITY.USUARIOS_ALMACEN')
            ->where('nombre_usuario', 'almacenadmin')
            ->count() > 0;
            
        if (!$adminExiste) {
            $passwordHash = Hash::make('1234567');
            
            DB::statement("
                INSERT INTO SECURITY.USUARIOS_ALMACEN 
                (ID_USUARIO, CEDULA, NOMBRE_USUARIO, EMAIL, CLAVE, STATUS, FECHA_CREACION, FK_ID_ROL, FK_ID_ALMACEN)
                VALUES (SECURITY.SEQU_USUARIOS_ALMACEN.NEXTVAL, 'ADMIN001', 'almacenadmin', 'admin@almacen.gob.ve', ?, 'A', SYSDATE, 1, 1)
            ", [$passwordHash]);
            
            $this->command->info('Usuario administrador (almacenadmin) creado correctamente.');
        } else {
            $this->command->info('El usuario administrador ya existe, omitiendo...');
        }

        // ========================================
        // INSTITUCIONES DE PRODUCCIÓN (151)
        // ========================================
        $institucionesExisten = DB::table('ALMACEN.INSTITUCIONES_ALMACEN')
            ->where('id_institucion', '>=', 13)
            ->count() > 0;
        
        if (!$institucionesExisten) {
            $instituciones = $this->getInstituciones();

            foreach ($instituciones as $inst) {
                DB::statement("
                    INSERT INTO ALMACEN.INSTITUCIONES_ALMACEN 
                    (ID_INSTITUCION, NOMBRE_INSTITUCION, TIPO_INSTITUCION, STATUS, FECHA_CREACION)
                    VALUES (ALMACEN.SEQ_INSTITUCIONES_ALMACEN.NEXTVAL, ?, ?, 'A', SYSDATE)
                ", [$inst['nombre'], $inst['tipo']]);
            }
            
            $this->command->info('Instituciones insertadas correctamente (' . count($instituciones) . ' registros).');
        } else {
            $this->command->info('Las instituciones ya existen, omitiendo...');
        }
    }

    /**
     * Retorna array de instituciones de producción
     */
    private function getInstituciones(): array
    {
        return [
            ['nombre' => 'Centro de Rehabilitación Alejandro Rhode', 'tipo' => 'Centro de Rehabilitacion'],
            ['nombre' => 'Hospital Miguel Perez Carreño', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital José Gregorio Hernandez', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Periatrico Elias Toro', 'tipo' => 'Hospital Pediatrico'],
            ['nombre' => 'Clinica Popular Patrocinio Peñuela Ruiz (El Valle)', 'tipo' => 'Clinica Popular'],
            ['nombre' => 'Maternidad Santa Ana', 'tipo' => 'Maternidad'],
            ['nombre' => 'Clinica Popular Francisco Salazar Meneses (El Paraiso)', 'tipo' => 'Clinica Popular'],
            ['nombre' => 'Centro de Especialidades Medicas Horacio Almeida', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Angel Vicente Ochoa', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Clinica Popular  Pedro Felipe Arreaza Calatrava (Catia)', 'tipo' => 'Clinica Popular'],
            ['nombre' => 'Clinica Popular de Caricuao', 'tipo' => 'Clinica Popular'],
            ['nombre' => 'Clinica Popular Alberto Lovera', 'tipo' => 'Clinica Popular'],
            ['nombre' => 'Centro Ambulatorio Julio Irribaren Borges', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Armando Castillo Plaza', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Servicio Oncologico Padre Machado', 'tipo' => 'Hospital Oncologico'],
            ['nombre' => 'Hospital Domingo Luciani', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio German Quintero', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio de Cua', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Dr Julio de Armas', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Carlos Diez del Ciervo', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Marcos Moncada', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro de Especialidades Medicas Dr Jose Maria Vargas', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Julio Rodriquez', 'tipo' => 'Hospital'],
            ['nombre' => 'Clinica Popular Pedro Garcia Morantes', 'tipo' => 'Clinica Popular'],
            ['nombre' => 'Hospital Victorino Santaella', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Maria Benitez', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas Jose Ignacio Baldo', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Jose Maria Carabaño Tosta', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio del Consejo Comunal Estado Tachira', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Dr Omar Guevara', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Pedro Emilio Carrillo', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Tulio Febres Cordero', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Jesus Yerena', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio del IPS', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro de Especialidades Medicas Magallanes de Catia', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Manuel Nuñez Tovar', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Carlos Arvelo', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Domingo Guzman Lander', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Doctor Jose Ignacio Baldo', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Tibulo Munoz Molina', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Militar Doctor Carlos Arvelo', 'tipo' => 'Hospital Militar'],
            ['nombre' => 'Hospital Jose Maria Vargas', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital General Martin Perez', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Benigno Mago', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Cecilio Acosta', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Domingo Antonio Guzman Lander', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Patrocinio Peñuela Ruiz', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Domingo Guzman  Lander', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Dr David Moctezuma', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Dr Felix Sanchez', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio de Veguitas', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Placido Diaz Villamil', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital El Cementerio de Ocumare', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Caricuao Caracas', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Antonio Maria Pineda', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio el Limón', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Angel Larralde', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas Simón Bolivar', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Jose Buhacen Moreno', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Israel Ranuarez Balza', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas del Estado Anzoategui', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Dr Jose Maria Benitez de la Victoria', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio el Callao', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Jesus Maria Casal', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Antonio Patricio Alcalá', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Balbino Leon', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Francisco Torrealba', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas Dr Gaspar Garcia de la Barqueta', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Militar y Asistencial Dr Vicente Salías Sanoja', 'tipo' => 'Hospital Militar'],
            ['nombre' => 'Hospital Dr Jose Ignacio Baldo de Caracas', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Francisco Molina Sierra', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Julio Criollo Rivas', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Gregorio Hernandez Estado Guarico', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Maria Teran', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Juaquillo', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Mariano Nuñez', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Corito', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Central de Maracay', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas de Charallave', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Victorino Santaella de la Colonia Tovar', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Ignacio Baldo del Valle', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Medico Ambulatorio Dr Victor Manuel Gonzalez Romero', 'tipo' => 'Centro Medico Ambulatorio'],
            ['nombre' => 'Hospital Materno Infantil Dr Carlos Arvelo de Caracas', 'tipo' => 'Hospital Materno Infantil'],
            ['nombre' => 'Centro de Especialidades Medicas Vargas', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital de Clinicas Caracas', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas Medico Ambulatorio Zuata', 'tipo' => 'Centro Medico Ambulatorio'],
            ['nombre' => 'Hospital Rivas Gimon', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas Leopoldo Manrique Terrero', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Dr Pastor Oropeza', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Medico Ambulatorio La Estrella', 'tipo' => 'Centro Medico Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio La Candelaria', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Jose Maria Benitez de San Joaquin de Turmero', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Manuel Rivas Gimon', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Placido Daniel Rodriguez Rivero', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Miguel Oraá', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Adolfo Prince Lara', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Central de Valencia', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Maria Benítez de San Mateo', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Adolfo Pons Maracaibo', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Padre Machado Upata', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Universitario Ruiz y Paéz de Ciudad Bolivar', 'tipo' => 'Hospital Universitario'],
            ['nombre' => 'Centro Ambulatorio Jose Luis Ramos', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Dr Felipe Guevara Rojas de El Tigre', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Gabriel Castillo Sanmiguel', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Rafael Gallardo', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Raul Leoni', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Hector Nouel Jourbet', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Uyapar', 'tipo' => 'Hospital'],
            ['nombre' => 'Farmacia Alto Costo Cumana', 'tipo' => 'Farmacia'],
            ['nombre' => 'Centro Ambulatorio Hector Farias', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Cesar Rodriguez', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Domingo Guzman Lander', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Luis Ortega', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio de Maturin', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Dr Jose Maria Vargas de La Guaira', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio de Carayaca', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Medico Ambulatorio Las Palmas', 'tipo' => 'Centro Medico Ambulatorio'],
            ['nombre' => 'Hospital Materno Infantil de Maracaibo', 'tipo' => 'Hospital Materno Infantil'],
            ['nombre' => 'Centro Ambulatorio Dr Francisco Antonio Rísquez', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Dr Rafael Zamora Arevalo', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Santa Ana', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro Ambulatorio Dr José Félix Alvarado', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Central de San Cristobal', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Dr Luis Razetti', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Centro de Especialidades Medicas Doctor Virgilio Montero', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Juaquillo II', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio de San Pedro de Coche', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Dr Jose Maria Benítez de Güigüe', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Medico Asistencial de la Parroquia El Valle', 'tipo' => 'Centro Medico Ambulatorio'],
            ['nombre' => 'Centro de Especialidades Medicas El Cementerio', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Dr Pastor Oropeza de Barquisimeto', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Maria Benítez de Mariara', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Maria Vargas de Caracas', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Central de Merida', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Maria Benítez San Carlos', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Maria Benítez de Barbacoas', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Jose Maria Benítez Canoabo', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Maria Benítez de Nirgua', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Medico Ambulatorio Las Mayas', 'tipo' => 'Centro Medico Ambulatorio'],
            ['nombre' => 'Hospital Jose Maria Benítez Las Tejerias', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas Doctor Pastor Oropeza', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Dr Jose Maria Benítez Guacara', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Maria Benítez San Diego', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio San Jose La Vega', 'tipo' => 'Ambulatorio'],
            ['nombre' => 'Hospital Jose Maria Benítez de Bejuma', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro de Especialidades Medicas de Los Teques', 'tipo' => 'Centro de Especialidades Medicas'],
            ['nombre' => 'Hospital Dr Jose Maria Benítez Miranda', 'tipo' => 'Hospital'],
            ['nombre' => 'Hospital Dr Jose Maria Benítez de Puerto Cabello', 'tipo' => 'Hospital'],
            ['nombre' => 'Centro Ambulatorio Dr Camilo Parada Frontado', 'tipo' => 'Ambulatorio'],
        ];
    }
}
