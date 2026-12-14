import { Form, Head, Link, usePage } from '@inertiajs/react';
import LugarController from '@/actions/App/Http/Controllers/Admin/LugarController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { migas } from '@/lib/migas';
import { create, edit, index } from '@/routes/lugares';

type LugarFoto = {
    id: number;
    url: string;
};

type LugarFormData = {
    id: number;
    nombre: string;
    descripcion: string | null;
    descripcion_en: string | null;
    descripcion_pt: string | null;
    descripcion_zh: string | null;
    ciudad: string;
    fotos: LugarFoto[];
};

const traducciones = [
    ['descripcion_en', 'Descripción en inglés'],
    ['descripcion_pt', 'Descripción en portugués'],
    ['descripcion_zh', 'Descripción en chino'],
] as const;

const claseTexto =
    'border-input w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]';

const claseColumna =
    'rounded-xl border bg-neutral-100 p-5 dark:bg-neutral-800 [&_input]:bg-background [&_textarea]:bg-background';

const idFormulario = 'editar-lugar';

export default function LugarForm({ lugar }: { lugar: LugarFormData | null }) {
    const editing = lugar !== null;
    const errores = usePage().props.errors as Record<
        string,
        string | undefined
    >;

    return (
        <>
            <Head title={editing ? 'Editar lugar' : 'Nuevo lugar'} />
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold">
                        {editing ? 'Editar lugar' : 'Nuevo lugar'}
                    </h1>
                    <p className="text-muted-foreground">
                        Este lugar queda en el catálogo y se puede ofrecer en la
                        ficha de varios choferes.
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <Form
                        {...(editing
                            ? LugarController.update.form(lugar.id)
                            : LugarController.store.form())}
                        id={idFormulario}
                        className={`space-y-6 ${claseColumna}`}
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="nombre">Nombre</Label>
                                    <Input
                                        id="nombre"
                                        name="nombre"
                                        defaultValue={lugar?.nombre ?? ''}
                                        required
                                    />
                                    <InputError message={errors.nombre} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="ciudad">Ciudad</Label>
                                    <Input
                                        id="ciudad"
                                        name="ciudad"
                                        defaultValue={
                                            lugar?.ciudad ?? 'Ushuaia'
                                        }
                                        required
                                    />
                                    <InputError message={errors.ciudad} />
                                </div>
                                <div className="grid gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="descripcion">
                                            Descripción
                                        </Label>
                                        <textarea
                                            id="descripcion"
                                            name="descripcion"
                                            defaultValue={
                                                lugar?.descripcion ?? ''
                                            }
                                            rows={4}
                                            className={claseTexto}
                                        />
                                        <InputError
                                            message={errors.descripcion}
                                        />
                                    </div>
                                    {traducciones.map(([campo, etiqueta]) => (
                                        <div key={campo} className="grid gap-2">
                                            <Label htmlFor={campo}>
                                                {etiqueta}
                                            </Label>
                                            <textarea
                                                id={campo}
                                                name={campo}
                                                defaultValue={
                                                    lugar?.[campo] ?? ''
                                                }
                                                rows={3}
                                                className={claseTexto}
                                            />
                                            <InputError
                                                message={errors[campo]}
                                            />
                                        </div>
                                    ))}
                                    <p className="text-sm text-muted-foreground">
                                        Si un idioma queda vacío, se muestra la
                                        descripción en español.
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button disabled={processing}>
                                        {editing ? 'Guardar' : 'Crear'}
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href={index()}>Volver</Link>
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>

                    <section className={`space-y-4 ${claseColumna}`}>
                        <div className="grid gap-2">
                            <Label htmlFor="fotos">Fotos</Label>
                            <Input
                                id="fotos"
                                name="fotos[]"
                                type="file"
                                accept="image/*"
                                multiple
                                form={idFormulario}
                            />
                            <InputError message={errores.fotos} />
                        </div>
                        {editing && lugar.fotos.length > 0 && (
                            <ul className="grid grid-cols-2 gap-3">
                                {lugar.fotos.map((foto) => (
                                    <li key={foto.id} className="space-y-2">
                                        <img
                                            src={foto.url}
                                            alt=""
                                            className="h-32 w-full rounded-md object-cover"
                                        />
                                        <Form
                                            {...LugarController.destroyFoto.form(
                                                [lugar.id, foto.id],
                                            )}
                                        >
                                            {({ processing }) => (
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    variant="destructive"
                                                    disabled={processing}
                                                    onClick={(event) => {
                                                        if (
                                                            !window.confirm(
                                                                '¿Quitar esta foto?',
                                                            )
                                                        ) {
                                                            event.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    Quitar foto
                                                </Button>
                                            )}
                                        </Form>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                {editing && (
                    <Form {...LugarController.destroy.form(lugar.id)}>
                        {({ processing }) => (
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={processing}
                                onClick={(event) => {
                                    if (
                                        !window.confirm(
                                            '¿Eliminar este lugar del catálogo?',
                                        )
                                    ) {
                                        event.preventDefault();
                                    }
                                }}
                            >
                                Eliminar lugar
                            </Button>
                        )}
                    </Form>
                )}
            </div>
        </>
    );
}

LugarForm.layout = ({
    lugar,
}: {
    lugar: { id: number; nombre: string } | null;
}) =>
    lugar
        ? migas(
              { title: 'Lugares', href: index() },
              { title: lugar.nombre, href: edit(lugar.id) },
          )
        : migas(
              { title: 'Lugares', href: index() },
              { title: 'Nuevo', href: create() },
          );
