import { Form, Head, Link, usePage } from '@inertiajs/react';
import { Car, ChevronDown, Clock, MapPin, Phone, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ChoferController from '@/actions/App/Http/Controllers/Admin/ChoferController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { descripcionPorDefecto } from '@/lib/descripcion-chofer';
import { migas } from '@/lib/migas';
import { create, detalle, edit, index } from '@/routes/drivers';
import { create as nuevoLugar } from '@/routes/lugares';
import { create as nuevoVehiculo } from '@/routes/vehiculos';
import HorarioController from '@/actions/App/Http/Controllers/Admin/HorarioController';

type ChoferFormData = {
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
    fondo: 'masculino' | 'femenino';
    vehiculo_id: number | null;
    foto_url: string | null;
    horarios: HorarioFormData[];
};
type VehiculoOpcion = {
    id: number;
    marca: string;
    modelo: string;
    anio: number | null;
    color: string | null;
};

type LugarOpcion = {
    id: number;
    nombre: string;
    ciudad: string;
    elegido: boolean;
    orden: number;
};

type HorarioFormData = {
    id: number;
    dia: string;
    empieza: string;
    termina: string | null;
    // nota: string | null;
};

function HorariosNuevos({ errors }: { errors: Record<string, string> }) {
    const [filas, setFilas] = useState([0]);
    const siguiente = useRef(1);

    return (
        <section className="space-y-4">
            <p className="text-sm text-muted-foreground">
                El día puede ser un texto, por ejemplo “Lunes a sábado”. La hora
                de fin es opcional. Se guardan al crear el chofer.
            </p>

            {filas.map((fila, index) => (
                <div key={fila} className="space-y-3 rounded-md border p-4">
                    <div className="grid gap-2">
                        <Label htmlFor={`dia-nuevo-${fila}`}>Día</Label>
                        <Input
                            id={`dia-nuevo-${fila}`}
                            name={`horarios[${index}][dia]`}
                            placeholder="Lunes a sábado"
                        />
                        <InputError message={errors[`horarios.${index}.dia`]} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor={`empieza-nuevo-${fila}`}>
                                Empieza
                            </Label>
                            <Input
                                id={`empieza-nuevo-${fila}`}
                                name={`horarios[${index}][empieza]`}
                                type="time"
                            />
                            <InputError
                                message={errors[`horarios.${index}.empieza`]}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor={`termina-nuevo-${fila}`}>
                                Termina
                            </Label>
                            <Input
                                id={`termina-nuevo-${fila}`}
                                name={`horarios[${index}][termina]`}
                                type="time"
                            />
                            <InputError
                                message={errors[`horarios.${index}.termina`]}
                            />
                        </div>
                    </div>
                    {/* <div className="grid gap-2">
                        <Label htmlFor={`nota-nuevo-${fila}`}>Nota</Label>
                        <Input id={`nota-nuevo-${fila}`} name={`horarios[${index}][nota]`} />
                        <InputError message={errors[`horarios.${index}.nota`]} />
                    </div> */}
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                            setFilas(filas.filter((item) => item !== fila))
                        }
                    >
                        Quitar
                    </Button>
                </div>
            ))}

            <Button
                type="button"
                variant="outline"
                onClick={() => {
                    setFilas([...filas, siguiente.current]);
                    siguiente.current += 1;
                }}
            >
                Otro horario
            </Button>
        </section>
    );
}

function HorariosDelChofer({
    slug,
    horarios,
}: {
    slug: string;
    horarios: HorarioFormData[];
}) {
    const errores = usePage().props.errors as Record<string, unknown>;
    const erroresNuevo = errores['horario-nuevo'];
    const hayErrores =
        !!erroresNuevo &&
        typeof erroresNuevo === 'object' &&
        Object.keys(erroresNuevo).length > 0;
    const [pedido, setPedido] = useState(false);
    const mostrarNuevo = pedido || hayErrores;

    return (
        <section className="space-y-4">
            <p className="text-sm text-muted-foreground">
                El día puede ser un texto, por ejemplo “Lunes a sábado”.
            </p>

            {horarios.map((horario) => (
                <div
                    key={horario.id}
                    className="space-y-3 rounded-md border p-4"
                >
                    <Form
                        {...HorarioController.update.form([slug, horario.id])}
                        errorBag={`horario-${horario.id}`}
                        className="space-y-3"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor={`dia-${horario.id}`}>
                                        Día
                                    </Label>
                                    <Input
                                        id={`dia-${horario.id}`}
                                        name="dia"
                                        defaultValue={horario.dia}
                                        required
                                    />
                                    <InputError message={errors.dia} />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor={`empieza-${horario.id}`}
                                        >
                                            Empieza
                                        </Label>
                                        <Input
                                            id={`empieza-${horario.id}`}
                                            name="empieza"
                                            type="time"
                                            defaultValue={horario.empieza}
                                            required
                                        />
                                        <InputError message={errors.empieza} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor={`termina-${horario.id}`}
                                        >
                                            Termina
                                        </Label>
                                        <Input
                                            id={`termina-${horario.id}`}
                                            name="termina"
                                            type="time"
                                            defaultValue={horario.termina ?? ''}
                                        />
                                        <InputError message={errors.termina} />
                                    </div>
                                </div>
                                {/* <div className="grid gap-2">
                                    <Label htmlFor={`nota-${horario.id}`}>Nota</Label>
                                    <Input id={`nota-${horario.id}`} name="nota" defaultValue={horario.nota ?? ''} />
                                    <InputError message={errors.nota} />
                                </div> */}
                                <div className="flex items-center gap-2">
                                    <Button size="sm" disabled={processing}>
                                        Guardar horario
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        type="submit"
                                        form={`eliminar-horario-${horario.id}`}
                                        disabled={processing}
                                        onClick={(event) => {
                                            if (
                                                !window.confirm(
                                                    '¿Eliminar este horario?',
                                                )
                                            ) {
                                                event.preventDefault();
                                            }
                                        }}
                                    >
                                        Eliminar
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                    <Form
                        {...HorarioController.destroy.form([slug, horario.id])}
                        id={`eliminar-horario-${horario.id}`}
                        className="hidden"
                    >
                        <span className="hidden" />
                    </Form>
                </div>
            ))}

            {mostrarNuevo ? (
                <Form
                    {...HorarioController.store.form(slug)}
                    errorBag="horario-nuevo"
                    resetOnSuccess
                    onSuccess={() => setPedido(false)}
                    className="space-y-3 rounded-md border p-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="dia-nuevo">Día</Label>
                                <Input
                                    id="dia-nuevo"
                                    name="dia"
                                    placeholder="Lunes a sábado"
                                    required
                                />
                                <InputError message={errors.dia} />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="empieza-nuevo">
                                        Empieza
                                    </Label>
                                    <Input
                                        id="empieza-nuevo"
                                        name="empieza"
                                        type="time"
                                        required
                                    />
                                    <InputError message={errors.empieza} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="termina-nuevo">
                                        Termina
                                    </Label>
                                    <Input
                                        id="termina-nuevo"
                                        name="termina"
                                        type="time"
                                    />
                                    <InputError message={errors.termina} />
                                </div>
                            </div>
                            {/* <div className="grid gap-2">
                                <Label htmlFor="nota-nuevo">Nota</Label>
                                <Input id="nota-nuevo" name="nota" />
                                <InputError message={errors.nota} />
                            </div> */}
                            <div className="flex items-center gap-2">
                                <Button size="sm" disabled={processing}>
                                    Guardar horario
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setPedido(false)}
                                >
                                    Quitar
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            ) : (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setPedido(true)}
                >
                    Otro horario
                </Button>
            )}
        </section>
    );
}

function textoVehiculo(vehiculo: VehiculoOpcion): string {
    return [vehiculo.marca, vehiculo.modelo, vehiculo.anio, vehiculo.color]
        .filter(Boolean)
        .join(' ');
}

function VehiculoDelChofer({
    vehiculos,
    elegido,
    error,
}: {
    vehiculos: VehiculoOpcion[];
    elegido: number | null;
    error?: string;
}) {
    const inicial =
        elegido && vehiculos.some((vehiculo) => vehiculo.id === elegido)
            ? String(elegido)
            : 'ninguno';
    const [valor, setValor] = useState(inicial);

    if (vehiculos.length === 0) {
        return (
            <div className="grid gap-2">
                <Label>Vehículo</Label>
                <p className="text-sm text-muted-foreground">
                    Todavía no hay vehículos en el catálogo.{' '}
                    <Link href={nuevoVehiculo()} className="underline">
                        Cargar el primero
                    </Link>
                    .
                </p>
            </div>
        );
    }

    return (
        <div className="grid gap-2">
            <Label htmlFor="vehiculo_id">Vehículo</Label>
            <Select value={valor} onValueChange={setValor}>
                <SelectTrigger id="vehiculo_id" className="w-full">
                    <SelectValue placeholder="Sin vehículo" />
                </SelectTrigger>
                <SelectContent position="item-aligned">
                    <SelectItem value="ninguno">Sin vehículo</SelectItem>
                    {vehiculos.map((vehiculo) => (
                        <SelectItem
                            key={vehiculo.id}
                            value={String(vehiculo.id)}
                        >
                            {textoVehiculo(vehiculo)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <input
                type="hidden"
                name="vehiculo_id"
                value={valor === 'ninguno' ? '' : valor}
            />
            <p className="text-sm text-muted-foreground">
                El mismo modelo puede asignarse a varios choferes.
            </p>
            <InputError message={error} />
        </div>
    );
}

function LugaresDelChofer({ lugares }: { lugares: LugarOpcion[] }) {
    if (lugares.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                Todavía no hay lugares en el catálogo.{' '}
                <Link href={nuevoLugar()} className="underline">
                    Cargar el primero
                </Link>
                .
            </p>
        );
    }

    return (
        <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
                Marcá los que este chofer ofrece. El número define el orden en
                su página.
            </p>
            <ul className="space-y-2">
                {lugares.map((lugar) => (
                    <li key={lugar.id} className="flex items-center gap-3">
                        <input
                            type="hidden"
                            name={`lugares[${lugar.id}][id]`}
                            value={lugar.id}
                        />
                        <input
                            id={`lugar-${lugar.id}`}
                            type="checkbox"
                            name={`lugares[${lugar.id}][elegido]`}
                            value="1"
                            defaultChecked={lugar.elegido}
                        />
                        <Label
                            htmlFor={`lugar-${lugar.id}`}
                            className="min-w-0 flex-1"
                        >
                            {lugar.nombre}
                            <span className="ml-2 text-xs text-muted-foreground">
                                {lugar.ciudad}
                            </span>
                        </Label>
                        <Input
                            name={`lugares[${lugar.id}][orden]`}
                            type="number"
                            min={0}
                            defaultValue={lugar.orden}
                            className="w-20"
                            aria-label={`Orden de ${lugar.nombre}`}
                        />
                    </li>
                ))}
            </ul>
        </div>
    );
}

const idFormulario = 'editar-chofer';

function ContactoDelChofer({
    chofer,
    errors,
    form,
}: {
    chofer: ChoferFormData | null;
    errors: Record<string, string>;
    form?: string;
}) {
    return (
        <div className="grid gap-4 border-t pt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Phone className="size-4" aria-hidden="true" />
                Contacto
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="telefono">Teléfono</Label>
                    <Input
                        id="telefono"
                        name="telefono"
                        form={form}
                        defaultValue={chofer?.telefono ?? ''}
                    />
                    <InputError message={errors.telefono} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="telefono_secundario">Otro teléfono</Label>
                    <Input
                        id="telefono_secundario"
                        name="telefono_secundario"
                        form={form}
                        defaultValue={chofer?.telefono_secundario ?? ''}
                    />
                    <InputError message={errors.telefono_secundario} />
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="correo">Correo</Label>
                <Input
                    id="correo"
                    name="correo"
                    type="email"
                    form={form}
                    defaultValue={chofer?.correo ?? ''}
                />
                <InputError message={errors.correo} />
            </div>
        </div>
    );
}

function Traducciones({
    chofer,
    errors,
}: {
    chofer: ChoferFormData | null;
    errors: Record<string, string>;
}) {
    const [abiertas, setAbiertas] = useState(() =>
        Boolean(
            chofer?.descripcion_en?.trim() ||
            chofer?.descripcion_pt?.trim() ||
            chofer?.descripcion_zh?.trim(),
        ),
    );

    useEffect(() => {
        if (
            errors.descripcion_en ||
            errors.descripcion_pt ||
            errors.descripcion_zh
        ) {
            setAbiertas(true);
        }
    }, [errors.descripcion_en, errors.descripcion_pt, errors.descripcion_zh]);

    return (
        <Collapsible open={abiertas} onOpenChange={setAbiertas}>
            <CollapsibleTrigger
                type="button"
                className="flex items-center gap-2 text-sm font-medium"
            >
                <ChevronDown
                    className={`size-4 transition-transform ${abiertas ? 'rotate-180' : ''}`}
                />
                Traducciones
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3 grid gap-4">
                {(
                    [
                        ['descripcion_en', 'Descripción en inglés'],
                        ['descripcion_pt', 'Descripción en portugués'],
                        ['descripcion_zh', 'Descripción en chino'],
                    ] as const
                ).map(([campo, etiqueta]) => (
                    <div key={campo} className="grid gap-2">
                        <Label htmlFor={`chofer-${campo}`}>{etiqueta}</Label>
                        <textarea
                            id={`chofer-${campo}`}
                            name={campo}
                            defaultValue={chofer?.[campo] ?? ''}
                            rows={2}
                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        />
                        <InputError message={errors[campo]} />
                    </div>
                ))}
                <p className="text-sm text-muted-foreground">
                    Si un idioma queda vacío, se muestra la descripción en
                    español. Si la de español también está vacía, se usa el
                    texto de ejemplo.
                </p>
            </CollapsibleContent>
        </Collapsible>
    );
}

function HorariosYContacto({ chofer }: { chofer: ChoferFormData }) {
    const errors = usePage().props.errors as Record<string, string>;

    return (
        <Card className="order-2 gap-4 bg-neutral-100 py-5 lg:col-start-2 lg:row-start-1 dark:bg-neutral-800 [&_[data-slot=select-trigger]]:bg-background [&_input]:bg-background [&_textarea]:bg-background">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Clock className="size-5" aria-hidden="true" />
                    Horarios
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
                <HorariosDelChofer
                    slug={chofer.slug}
                    horarios={chofer.horarios}
                />
                <ContactoDelChofer
                    chofer={chofer}
                    errors={errors}
                    form={idFormulario}
                />
            </CardContent>
        </Card>
    );
}

export default function ChoferForm({
    chofer,
    lugares,
    vehiculos,
}: {
    chofer: ChoferFormData | null;
    lugares: LugarOpcion[];
    vehiculos: VehiculoOpcion[];
}) {
    const editing = chofer !== null;

    return (
        <>
            <Head title={editing ? 'Editar chofer' : 'Nuevo chofer'} />
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-semibold">
                        {editing ? 'Editar chofer' : 'Nuevo chofer'}
                    </h1>
                    <p className="text-muted-foreground">
                        Estos datos son los que ve el turista en la página
                        pública.
                    </p>
                </div>

                <div className="grid items-start gap-4 lg:grid-cols-2">
                    <Form
                        {...(editing
                            ? ChoferController.update.form(chofer.slug)
                            : ChoferController.store.form())}
                        id={idFormulario}
                        className="contents"
                    >
                        {({ processing, errors }) => (
                            <>
                                <Card className="order-1 gap-4 bg-neutral-100 py-5 lg:col-start-1 lg:row-start-1 dark:bg-neutral-800 [&_[data-slot=select-trigger]]:bg-background [&_input]:bg-background [&_textarea]:bg-background">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <User
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                            Chofer
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid gap-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="nombre">
                                                Nombre y apellido
                                            </Label>
                                            <Input
                                                id="nombre"
                                                name="nombre"
                                                defaultValue={
                                                    chofer?.nombre ?? ''
                                                }
                                                required
                                            />
                                            <InputError
                                                message={errors.nombre}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="slug">
                                                URL slug
                                            </Label>
                                            <Input
                                                id="slug"
                                                name="slug"
                                                defaultValue={
                                                    chofer?.slug ?? ''
                                                }
                                                placeholder="juan-perez"
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Si la dejás vacía, se arma con
                                                el nombre. La página queda en
                                                /juan-perez.
                                            </p>
                                            <InputError message={errors.slug} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="foto">Foto</Label>
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={
                                                        chofer?.foto_url ??
                                                        '/images/chofer-sin-foto.jpg'
                                                    }
                                                    alt=""
                                                    className="size-16 rounded-full object-cover"
                                                />
                                                <div className="grid min-w-0 flex-1 gap-2">
                                                    <Input
                                                        id="foto"
                                                        name="foto"
                                                        type="file"
                                                        accept="image/*"
                                                    />
                                                    {editing &&
                                                        chofer.foto_url && (
                                                            <Button
                                                                type="submit"
                                                                size="sm"
                                                                variant="destructive"
                                                                form="quitar-foto-chofer"
                                                                className="w-fit"
                                                                onClick={(
                                                                    event,
                                                                ) => {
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
                                                </div>
                                            </div>
                                            <InputError message={errors.foto} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label>Fondo de la tarjeta</Label>
                                            <div className="flex gap-4 text-sm">
                                                <label className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        name="fondo"
                                                        value="masculino"
                                                        defaultChecked={
                                                            (chofer?.fondo ??
                                                                'masculino') ===
                                                            'masculino'
                                                        }
                                                    />
                                                    Masculino
                                                </label>
                                                <label className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        name="fondo"
                                                        value="femenino"
                                                        defaultChecked={
                                                            chofer?.fondo ===
                                                            'femenino'
                                                        }
                                                    />
                                                    Femenino
                                                </label>
                                            </div>
                                            <InputError
                                                message={errors.fondo}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="descripcion">
                                                Descripción
                                            </Label>
                                            <textarea
                                                id="descripcion"
                                                name="descripcion"
                                                defaultValue={
                                                    chofer?.descripcion ?? ''
                                                }
                                                placeholder={
                                                    descripcionPorDefecto
                                                }
                                                rows={3}
                                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            />
                                            <InputError
                                                message={errors.descripcion}
                                            />
                                        </div>
                                        <Traducciones
                                            chofer={chofer}
                                            errors={errors}
                                        />
                                    </CardContent>
                                </Card>

                                {!editing && (
                                    <Card className="order-2 gap-4 bg-neutral-100 py-5 lg:col-start-2 lg:row-start-1 dark:bg-neutral-800 [&_[data-slot=select-trigger]]:bg-background [&_input]:bg-background [&_textarea]:bg-background">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Clock
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                                Horarios
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="grid gap-4">
                                            <HorariosNuevos errors={errors} />
                                            <ContactoDelChofer
                                                chofer={chofer}
                                                errors={errors}
                                            />
                                        </CardContent>
                                    </Card>
                                )}

                                <Card className="order-3 gap-4 bg-neutral-100 py-5 lg:col-start-1 lg:row-start-2 dark:bg-neutral-800 [&_[data-slot=select-trigger]]:bg-background [&_input]:bg-background [&_textarea]:bg-background">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Car
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                            Vehículo
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <VehiculoDelChofer
                                            vehiculos={vehiculos}
                                            elegido={
                                                chofer?.vehiculo_id ?? null
                                            }
                                            error={errors.vehiculo_id}
                                        />
                                    </CardContent>
                                </Card>

                                <Card className="order-4 gap-4 bg-neutral-100 py-5 lg:col-start-2 lg:row-start-2 dark:bg-neutral-800 [&_[data-slot=select-trigger]]:bg-background [&_input]:bg-background [&_textarea]:bg-background">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <MapPin
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                            Lugares
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <LugaresDelChofer lugares={lugares} />
                                    </CardContent>
                                </Card>

                                <div className="order-5 flex flex-col gap-4 lg:col-span-2 lg:row-start-3">
                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            name="activo"
                                            value="1"
                                            defaultChecked={
                                                chofer?.activo ?? true
                                            }
                                        />
                                        Activo. Si lo desmarcás, el turista ve
                                        el aviso de página no disponible.
                                    </label>
                                    <div className="grid gap-2">
                                        <Label htmlFor="pago_hasta">
                                            Pagó hasta
                                        </Label>
                                        <Input
                                            id="pago_hasta"
                                            name="pago_hasta"
                                            type="date"
                                            defaultValue={
                                                chofer?.pago_hasta ?? ''
                                            }
                                            className="w-44 bg-background"
                                        />
                                        <p className="text-sm text-muted-foreground">
                                            Si ese día ya pasó, la página deja
                                            de verse aunque siga activo. Vacío
                                            no vence.
                                        </p>
                                        <InputError
                                            message={errors.pago_hasta}
                                        />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button disabled={processing}>
                                            {editing ? 'Guardar' : 'Crear'}
                                        </Button>
                                        {editing && (
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                    >
                                                        Eliminar
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogTitle>
                                                        ¿Seguro que querés
                                                        eliminar a{' '}
                                                        {chofer.nombre}?
                                                    </DialogTitle>
                                                    <DialogDescription>
                                                        Se borran la página
                                                        pública y los horarios.
                                                        Esta acción no se puede
                                                        deshacer.
                                                    </DialogDescription>
                                                    <Form
                                                        {...ChoferController.destroy.form(
                                                            chofer.slug,
                                                        )}
                                                    >
                                                        {({ processing }) => (
                                                            <DialogFooter className="gap-2">
                                                                <DialogClose
                                                                    asChild
                                                                >
                                                                    <Button
                                                                        type="button"
                                                                        variant="secondary"
                                                                    >
                                                                        Cancelar
                                                                    </Button>
                                                                </DialogClose>
                                                                <Button
                                                                    type="submit"
                                                                    variant="destructive"
                                                                    disabled={
                                                                        processing
                                                                    }
                                                                >
                                                                    Eliminar
                                                                </Button>
                                                            </DialogFooter>
                                                        )}
                                                    </Form>
                                                </DialogContent>
                                            </Dialog>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}
                    </Form>

                    {editing && chofer.foto_url && (
                        <Form
                            {...ChoferController.destroyFoto.form(chofer.slug)}
                            id="quitar-foto-chofer"
                            className="hidden"
                        >
                            <span className="hidden" />
                        </Form>
                    )}

                    {editing && <HorariosYContacto chofer={chofer} />}
                </div>
            </div>
        </>
    );
}

ChoferForm.layout = ({
    chofer,
}: {
    chofer: { nombre: string; slug: string } | null;
}) =>
    chofer
        ? migas(
              { title: 'Choferes', href: index() },
              { title: chofer.nombre, href: detalle(chofer.slug) },
              { title: 'Editar', href: edit(chofer.slug) },
          )
        : migas(
              { title: 'Choferes', href: index() },
              { title: 'Nuevo', href: create() },
          );
