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
            Falta configurar las credenciales de Firebase
          </h2>
          <p className="text-sm leading-relaxed text-stone-600">
            Copia <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">.env.example</code>{' '}
            a <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">.env.local</code> y
            agrega la configuración web de tu proyecto Firebase, o prueba localmente usando los
            emuladores de Firebase.
          </p>
          <div className="rounded-2xl bg-stone-900 p-4 text-xs text-stone-100">
            <div className="mb-2 flex items-center gap-2 text-amber-300">
              <Terminal className="h-3.5 w-3.5" />
              <span className="font-semibold">Prueba rápida con emuladores locales</span>
            </div>
            <pre className="overflow-x-auto leading-relaxed">
              {`npm run emulators\nnpm run dev:emulators`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
