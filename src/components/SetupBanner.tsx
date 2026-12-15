import { AlertTriangle, Terminal } from 'lucide-react';

export function SetupBanner() {
  return (
    <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-stone-900">
            Falta completar las credenciales locales de Firebase
          </h2>
          <p className="text-sm leading-relaxed text-stone-600">
            Para probar en local con <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">npm run dev</code>,
            completa <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">.env.local</code>{' '}
            con los valores de tu Web App de Firebase Console. Si despliegas en Firebase Hosting,
            la configuración se carga automáticamente desde{' '}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">/__/firebase/init.json</code>.
          </p>
          <div className="rounded-2xl bg-stone-900 p-4 text-xs text-stone-100">
            <div className="mb-2 flex items-center gap-2 text-amber-300">
              <Terminal className="h-3.5 w-3.5" />
              <span className="font-semibold">Obtener configuración o desplegar</span>
            </div>
            <pre className="overflow-x-auto leading-relaxed">
              {`npx -y firebase-tools@latest apps:sdkconfig WEB --project cartas-navidad-3202e\nnpm run deploy:spark`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
