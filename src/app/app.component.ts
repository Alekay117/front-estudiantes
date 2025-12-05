import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  template: `
    <div class="container">
      <h1>Gestión de Estudiantes</h1>

      <!-- Formulario -->
      <div class="card">
        <h3>{{ editando ? 'Editar Estudiante' : 'Agregar Estudiante' }}</h3>

        <div class="form-row">
          <input [(ngModel)]="form.firstName" placeholder="Nombre">
          <input [(ngModel)]="form.lastName" placeholder="Apellido">
          <input [(ngModel)]="form.email" placeholder="Email">
          <input type="number" [(ngModel)]="form.age" placeholder="Edad">
        </div>

        <!-- Botones dinámicos -->
        <div style="display:flex; gap:10px;">
          <button *ngIf="!editando" class="btn primary" (click)="agregarEstudiante()">
            Agregar
          </button>

          <button *ngIf="editando" class="btn primary" (click)="guardarCambios()">
            Guardar Cambios
          </button>

          <button *ngIf="editando" class="btn danger" (click)="cancelarEdicion()">
            Cancelar
          </button>
        </div>
      </div>

      <!-- Lista -->
      <div>
        <h3>Estudiantes</h3>

        <table *ngIf="estudiantes.length > 0" class="styled-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Email</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let e of estudiantes">
              <td>{{ e.id }}</td>
              <td>{{ e.firstName }}</td>
              <td>{{ e.lastName }}</td>
              <td>{{ e.email }}</td>
              <td>
                <button class="btn primary" (click)="editarEstudiante(e)">
                  Editar
                </button>

                <button class="btn danger" (click)="eliminarEstudiante(e.id)">
                  Eliminar
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div *ngIf="estudiantes.length === 0" class="no-data">
          No hay estudiantes
        </div>
      </div>
    </div>
  `
})
export class AppComponent implements OnInit {

  estudiantes: any[] = [];

  form = {
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    age: 18
  };

  editando = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.cargarEstudiantes();
  }

  cargarEstudiantes() {
    this.http.get<any>('/api/students').subscribe({
      next: (resp) => {
        this.estudiantes = resp.data || [];
      },
      error: (err) => console.error('Error cargando:', err)
    });
  }

  agregarEstudiante() {
    this.http.post<any>('/api/students', this.form).subscribe({
      next: (resp) => {
        if (resp.data) this.estudiantes.push(resp.data);
        this.resetForm();
      },
      error: (err) => alert('Error: ' + (err.error?.message || 'No se pudo agregar'))
    });
  }

  editarEstudiante(est: any) {
    this.editando = true;

    // Copiar valores al formulario
    this.form = { ...est };
  }

  guardarCambios() {
    this.http.put<any>(`/api/students/${this.form.id}`, this.form).subscribe({
      next: (resp) => {
        // Actualizar el elemento en la tabla
        const idx = this.estudiantes.findIndex(e => e.id === this.form.id);
        if (idx !== -1) this.estudiantes[idx] = resp.data;

        this.cancelarEdicion();
      },
      error: (err) => alert('Error actualizando: ' + (err.error?.message || 'No se pudo actualizar'))
    });
  }

  cancelarEdicion() {
    this.editando = false;
    this.resetForm();
  }

  eliminarEstudiante(id: number) {
    if (!confirm('¿Eliminar este estudiante?')) return;

    this.http.delete(`/api/students/${id}`).subscribe({
      next: () => {
        this.estudiantes = this.estudiantes.filter(e => e.id !== id);
      },
      error: (err) => console.error('Error eliminando:', err)
    });
  }

  resetForm() {
    this.form = {
      id: null,
      firstName: '',
      lastName: '',
      email: '',
      age: 18
    };
  }
}
