import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ViewContainerRef,
  OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../user.service';
import { User } from '../models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css']
})
export class UserDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  
  @ViewChild('chartCanvas', { static: false })
  chartCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('modalContainer', { read: ViewContainerRef, static: true })
  modalContainer!: ViewContainerRef;

  users: User[] = [];
  subscription!: Subscription;

  // role counts
  roleCounts = { Admin: 0, Editor: 0, Viewer: 0 };

  // chart instance
  chart: any = null;
  ChartJsModule: any = null;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.subscription = this.userService.users$.subscribe(list => {
      this.users = list;
      this.updateRoleCounts();
      this.updateChart();
    });
  }

  async ngAfterViewInit(): Promise<void> {
    await this.loadChartLibrary();
    this.createChart();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private async loadChartLibrary() {
    const mod = await import('chart.js');
    this.ChartJsModule = mod;

    this.ChartJsModule.Chart.register(
      mod.PieController,
      mod.ArcElement,
      mod.Tooltip,
      mod.Legend
    );
  }

  private updateRoleCounts() {
    this.roleCounts = { Admin: 0, Editor: 0, Viewer: 0 };
    this.users.forEach(u => {
      if (u.role === 'Admin') this.roleCounts.Admin++;
      if (u.role === 'Editor') this.roleCounts.Editor++;
      if (u.role === 'Viewer') this.roleCounts.Viewer++;
    });
  }


  private createChart() {
    if (!this.ChartJsModule) return;
    if (!this.chartCanvas) return;

    const ctx = this.chartCanvas.nativeElement.getContext('2d')!;
    if (this.chart) this.chart.destroy();

    const { Chart } = this.ChartJsModule;

    this.chart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Admin', 'Editor', 'Viewer'],
        datasets: [
          {
            data: [
              this.roleCounts.Admin,
              this.roleCounts.Editor,
              this.roleCounts.Viewer
            ],
            backgroundColor: ['#1c4980', '#3a7bd5', '#b3c0d9']
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }


  private updateChart() {
    if (!this.chart) return;

    this.chart.data.datasets[0].data = [
      this.roleCounts.Admin,
      this.roleCounts.Editor,
      this.roleCounts.Viewer
    ];

    this.chart.update();
  }


  async openAddUserModal() {
    this.modalContainer.clear();
    const mod = await import('../user-form/user-form.component');
    const { UserFormComponent } = mod;

    const componentRef = this.modalContainer.createComponent(UserFormComponent);

    componentRef.instance.closed.subscribe(() => componentRef.destroy());

    componentRef.instance.submitted.subscribe((data: any) => {
      this.userService.addUser({
        name: data.name,
        email: data.email,
        role: data.role
      });
      componentRef.destroy();
    });
  }
}
