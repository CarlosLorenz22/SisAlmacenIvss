<div>
    <!-- The best way to take care of the future is to take care of the present moment. - Thich Nhat Hanh -->
    <h1>Vista de Almacenes</h1>
    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Nombre</th>
            </tr>
        </thead>
        <tbody>
            @foreach($almacenes as $almacen)
                <tr>
                    <td>{{ $almacen->id_almacen }}</td>
                    <td>{{ $almacen->nombre_almacen }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</div>
