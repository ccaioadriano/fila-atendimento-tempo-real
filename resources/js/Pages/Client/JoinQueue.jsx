import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function JoinQueue() {
    const { post, processing } = useForm();

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('queue.store'));
    };

    return (
        <>
            <Head title="Entrar na Fila" />

            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                        Entrar na Fila de Atendimento
                    </h1>

                    <form onSubmit={submit}>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {processing ? 'Processando...' : 'Entrar na Fila'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
