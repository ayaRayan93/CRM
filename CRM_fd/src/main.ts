import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app'; // لاحظ استدعاء App هنا

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
