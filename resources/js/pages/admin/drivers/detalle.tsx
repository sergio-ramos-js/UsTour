import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { migas } from '@/lib/migas';
import { detalle, edit, index, tarjeta } from '@/routes/drivers';

type Horario = {
    id: number;
    dia: string;
    empieza: string;
    termina: string | null;
};

type Lugar = {
    id: number;
    nombre: string;
    ciudad: string;
};

type Vehiculo = {
    texto: string;
    pasajeros: number;
    baul: string | null;
    portaequipaje: boolean;
};

type ChoferDetalle = {
    nombre: string;
    slug: string;
    descripcion: string | null;
    descripcion_en: string | null;
    descripcion_pt: string | null;
    descripcion_zh: string | null;
    telefono: string | null;
    telefono_secundario: string | null;
    correo: string | null;
    activo: boolean;
    pago_hasta: string | null;
    publicado: boolean;
    fondo: 'masculino' | 'femenino';
    foto_url: string | null;
    vehiculo: Vehiculo | null;
    horarios: Horario[];
    lugares: Lugar[];
};

function fechaCorta(iso: string): string {
    const [anio, mes, dia] = iso.split('-');

    return `${dia}/${mes}/${anio}`;
}

function texto(valor: string | null, vacio: string): string {
    const limpio = valor?.trim();

    return limpio ? limpio : vacio;
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="grid grid-cols-[8.5rem_1fr] gap-3 px-3 py-2">
            <dt className="text-muted-foreground">{etiqueta}</dt>
            <dd className="whitespace-pre-line">{valor}</dd>
        </div>
    );
}

function vehiculo(dato: Vehiculo | null): string {
    if (dato === null) {
        return 'Sin vehículo';
    }

    return [
        dato.texto,
        `${dato.pasajeros} pasajeros`,
        dato.baul?.trim() || null,
        dato.portaequipaje ? 'Con portaequipaje' : 'Sin portaequipaje',
    ]
        .filter(Boolean)
        .join(' · ');
}

export default function DetalleChofer({ chofer }: { chofer: ChoferDetalle }) {
    const descripciones = [
        chofer.descripcion?.trim() || 'Sin descripción',
        chofer.descripcion_en?.trim()
            ? `Inglés: ${chofer.descripcion_en.trim()}`
            : null,
        chofer.descripcion_pt?.trim()
            ? `Portugués: ${chofer.descripcion_pt.trim()}`
            : null,
        chofer.descripcion_zh?.trim()
            ? `Chino: ${chofer.descripcion_zh.trim()}`
            : null,
    ]
        .filter(Boolean)
        .join('\n');

    const horarios =
        chofer.horarios.length === 0
            ? 'Sin horarios'
            : chofer.horarios
                  .map(
                      (horario) =>
                          `${horario.dia} ${horario.empieza}${horario.termina ? ` a ${horario.termina}` : ''}`,
                  )
                  .join('\n');

    const lugares =
        chofer.lugares.length === 0
            ? 'Sin lugares'
            : chofer.lugares
                  .map((lugar) => `${lugar.nombre} (${lugar.ciudad})`)
                  .join(', ');

    return (
        <>
            <Head title={chofer.nombre} />
            <div className="flex h-full flex-1 flex-col gap-3 p-4">
                <div className="flex max-w-2xl flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <img
                            src={
                                chofer.foto_url ?? '/images/chofer-sin-foto.jpg'
                            }
                            alt=""
                            className="size-12 shrink-0 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                            <h1 className="truncate font-semibold">
                                {chofer.nombre}
                            </h1>
                            <p className="truncate text-sm text-muted-foreground">
                                /{chofer.slug}
                            </p>
                        </div>
                        <div className="flex flex-col items-start gap-1">
                            <Badge
                                variant={
                                    chofer.publicado ? 'default' : 'destructive'
                                }
                                className={
                                    chofer.publicado
                                        ? 'border-transparent bg-[#15803d] text-white dark:bg-[#15803d]'
                                        : chofer.activo
                                          ? 'border-transparent bg-amber-700 text-white dark:bg-amber-700'
                                          : 'dark:bg-destructive'
                                }
                            >
                                {!chofer.activo
                                    ? 'Inactivo'
                                    : chofer.publicado
                                      ? 'Activo'
                                      : 'Vencido'}
                            </Badge>
                            {chofer.pago_hasta && (
                                <p className="text-xs text-muted-foreground">
                                    Pagó hasta {fechaCorta(chofer.pago_hasta)}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <Button asChild size="sm" variant="outline">
                            <a
                                href={`/${chofer.slug}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Ver página
                            </a>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                            <a
                                href={tarjeta.url(chofer.slug)}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Tarjeta
                            </a>
                        </Button>
                        <Button asChild size="sm">
                            <Link href={edit(chofer.slug)}>Editar</Link>
                        </Button>
                    </div>
                </div>

                <dl className="max-w-2xl divide-y rounded-xl border text-sm">
                    <Fila
                        etiqueta="Fondo"
                        valor={
                            chofer.fondo === 'femenino'
                                ? 'Femenino'
                                : 'Masculino'
                        }
                    />
                    <Fila
                        etiqueta="Teléfono"
                        valor={texto(chofer.telefono, 'Sin teléfono')}
                    />
                    <Fila
                        etiqueta="Otro teléfono"
                        valor={texto(
                            chofer.telefono_secundario,
                            'Sin teléfono',
                        )}
                    />
                    <Fila
                        etiqueta="Correo"
                        valor={texto(chofer.correo, 'Sin correo')}
                    />
                    <Fila etiqueta="Descripción" valor={descripciones} />
                    <Fila
                        etiqueta="Vehículo"
                        valor={vehiculo(chofer.vehiculo)}
                    />
                    <Fila etiqueta="Horarios" valor={horarios} />
                    <Fila etiqueta="Lugares" valor={lugares} />
                </dl>
            </div>
        </>
    );
}

DetalleChofer.layout = ({
    chofer,
}: {
    chofer: { nombre: string; slug: string };
}) =>
    migas(
        { title: 'Choferes', href: index() },
        { title: chofer.nombre, href: detalle(chofer.slug) },
    );
