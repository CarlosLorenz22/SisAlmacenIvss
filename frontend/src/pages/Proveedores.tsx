import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import CrudTable from '../components/crud/CrudTable';
import CrudModal from '../components/crud/CrudModal';
import { proveedoresApi, Proveedor, TipoProveedor } from '../api/proveedores';

export default function Proveedores() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [tipos, setTipos] = useState<TipoProveedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedItem, setSelectedItem] = useState<Proveedor | null>(null);

  const columns = [
    { key: 'nombre_proveedor', label: 'Proveedor', sortable: true },
    { key: 'telefono', label: 'Teléfono', sortable: true },
    { key: 'nombre_tipo', label: 'Tipo de Proveedor', sortable: true },
    { key: 'fecha_registro', label: 'Fecha Registro', sortable: true, type: 'date' as const }
  ];

  const formFields = [
    {
      name: 'nombre_proveedor',
      label: 'Nombre del Proveedor',
      type: 'text' as const,
      required: true,
      placeholder: 'Ej: Distribuidora XYZ C.A.'
    },
    {
      name: 'telefono',
      label: 'Teléfono',
      type: 'text' as const,
      placeholder: 'Ej: 0212-1234567'
    },
    {
      name: 'fk_id_tipo_proveedor',
      label: 'Tipo de Proveedor',
      type: 'select' as const,
      required: true,
      options: tipos.map(tipo => ({
        value: tipo.id_tipo_proveedor || tipo.ID_TIPO_PROVEEDOR || 0,
        label: tipo.nombre_tipo || tipo.NOMBRE_TIPO || ''
      }))
    }
  ];

  useEffect(() => {
    fetchData();
    fetchTipos();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await proveedoresApi.getAll();
      if (response.success) {
        // Normalizar las claves a minúsculas
        const normalizedData = (response.data || []).map((item: any) => ({
          id_proveedor: item.id_proveedor || item.ID_PROVEEDOR,
          nombre_proveedor: item.nombre_proveedor || item.NOMBRE_PROVEEDOR,
          telefono: item.telefono || item.TELEFONO,
          fecha_registro: item.fecha_registro || item.FECHA_REGISTRO,
          fk_id_tipo_proveedor: item.fk_id_tipo_proveedor || item.FK_ID_TIPO_PROVEEDOR,
          nombre_tipo: item.nombre_tipo || item.NOMBRE_TIPO
        }));
        setProveedores(normalizedData);
      }
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Error al cargar los proveedores'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTipos = async () => {
    try {
      const response = await proveedoresApi.getTipos();
      if (response.success) {
        // Normalizar las claves a minúsculas
        const normalizedTipos = (response.data || []).map((tipo: any) => ({
          id_tipo_proveedor: tipo.id_tipo_proveedor || tipo.ID_TIPO_PROVEEDOR,
          nombre_tipo: tipo.nombre_tipo || tipo.NOMBRE_TIPO
        }));
        setTipos(normalizedTipos);
      }
    } catch (error) {
      console.error('Error al cargar tipos de proveedores:', error);
    }
  };

  const handleCreate = () => {
    setSelectedItem(null);
    setModalMode('create');
    setModalOpen(true);
  };

  const handleEdit = (item: Proveedor) => {
    setSelectedItem(item);
    setModalMode('edit');
    setModalOpen(true);
  };

  const handleView = (item: Proveedor) => {
    setSelectedItem(item);
    setModalMode('view');
    setModalOpen(true);
  };

  const handleDelete = async (item: Proveedor) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará el proveedor: ${item.nombre_proveedor}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        const id = item.id_proveedor;
        if (!id) throw new Error('ID de proveedor no válido');

        await proveedoresApi.delete(id);
        
        Swal.fire({
          icon: 'success',
          title: 'Eliminado',
          text: 'Proveedor eliminado exitosamente',
          timer: 2000,
          showConfirmButton: false
        });
        
        fetchData();
      } catch (error: any) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Error al eliminar el proveedor'
        });
      }
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      if (modalMode === 'create') {
        await proveedoresApi.create(data);
        Swal.fire({
          icon: 'success',
          title: 'Creado',
          text: 'Proveedor creado exitosamente',
          timer: 2000,
          showConfirmButton: false
        });
      } else if (modalMode === 'edit') {
        const id = selectedItem?.id_proveedor;
        if (!id) throw new Error('ID de proveedor no válido');
        
        await proveedoresApi.update(id, data);
        Swal.fire({
          icon: 'success',
          title: 'Actualizado',
          text: 'Proveedor actualizado exitosamente',
          timer: 2000,
          showConfirmButton: false
        });
      }
      
      setModalOpen(false);
      fetchData();
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Error al guardar el proveedor'
      });
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Proveedores</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Gestión de proveedores del sistema
        </p>
      </div>

      <CrudTable
        title="Gestión de Proveedores"
        data={proveedores}
        columns={columns}
        loading={loading}
        onCreate={handleCreate}
        onEdit={handleEdit}
        onView={handleView}
        onDelete={handleDelete}
      />

      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        mode={modalMode}
        title={
          modalMode === 'create'
            ? 'Agregar Proveedor'
            : modalMode === 'edit'
            ? 'Editar Proveedor'
            : 'Ver Proveedor'
        }
        fields={formFields}
        initialData={selectedItem || {}}
      />
    </div>
  );
}
