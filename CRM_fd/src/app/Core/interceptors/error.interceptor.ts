import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError(err => {
      const status = err.status;
      const body = err.error;

      if (status === 401) {
        auth.logout();
        Swal.fire({
          icon: 'warning',
          title: 'انتهت الجلسة',
          text: 'يرجى تسجيل الدخول مرة أخرى.',
          confirmButtonText: 'حسناً'
        });
      } else if (status === 403) {
        Swal.fire('ممنوع', body?.message ?? 'ليس لديك صلاحية.', 'error');
      } else if (status === 400 && body?.errors) {
        const errors = Object.entries(body.errors)
          .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`)
          .join('\n');
        Swal.fire('خطأ في البيانات', errors, 'error');
      } else if (status === 404) {
        Swal.fire('غير موجود', body?.message ?? 'المورد غير موجود.', 'warning');
      } else if (status === 422) {
        Swal.fire('قاعدة عمل', body?.message ?? 'لا يمكن تنفيذ العملية.', 'warning');
      } else if (status >= 500) {
        Swal.fire({
          icon: 'error',
          title: 'خطأ في الخادم',
          html: `
            <p>${body?.message ?? 'حدث خطأ غير متوقع.'}</p>
            ${body?.traceId ? `<small>Trace: ${body.traceId}</small>` : ''}
          `
        });
      }

      return throwError(() => err);
    })
  );
};
