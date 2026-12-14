import { Head } from '@inertiajs/react';
import { ControlesPublicos, useTextos } from '@/components/controles-publicos';

export default function Portada() {
    const textos = useTextos();

    return (
        <>
            <Head title={textos.inicio} />
            <main className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
                <header className="relative h-72 overflow-hidden bg-neutral-950 text-white sm:h-96">
                    <img
                        src="/images/ushuaia-header.jpg"
                        alt=""
                        className="h-full w-full origin-top scale-[1.65] object-cover object-[center_22%] sm:scale-100"
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent" />
                    <div className="absolute inset-x-0 top-0 z-10">
                        <div className="mx-auto flex max-w-5xl justify-end px-4 py-4 sm:px-6 sm:py-6">
                            <ControlesPublicos />
                        </div>
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent">
                        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
                            <h1
                                translate="no"
                                className="notranslate text-4xl font-semibold tracking-tight sm:text-6xl"
                            >
                                UsTour
                            </h1>
                        </div>
                    </div>
                </header>
                <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
                    <div className="max-w-2xl space-y-3 leading-relaxed">
                        <p>{textos.inicio_1}</p>
                        <p>{textos.inicio_2}</p>
                    </div>
                    <section className="max-w-2xl rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
                        <h2 className="text-lg font-semibold">
                            {textos.inicio_chofer}
                        </h2>
                        <p className="mt-2 leading-relaxed text-neutral-600 dark:text-neutral-300">
                            {textos.inicio_publicar}{' '}
                            <a
                                href="tel:+542901447747"
                                translate="no"
                                className="notranslate font-medium text-neutral-900 underline dark:text-neutral-100"
                            >
                                2901 447747
                            </a>{' '}
                            {textos.inicio_publicar_o}{' '}
                            <a
                                href="mailto:oigresrol20@gmail.com"
                                translate="no"
                                className="notranslate font-medium text-neutral-900 underline dark:text-neutral-100"
                            >
                                oigresrol20@gmail.com
                            </a>
                            {textos.inicio_publicar_fin}
                        </p>
                    </section>
                </div>
            </main>
        </>
    );
}
