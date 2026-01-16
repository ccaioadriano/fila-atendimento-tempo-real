import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function QueueStatus({ queueEntry }) {
    const [position, setPosition] = useState(queueEntry.position);
    const [status, setStatus] = useState(queueEntry.status);

    useEffect(() => {
        // Laravel Echo será configurado aqui
        // Escutar eventos do canal queue.client.{id}
    }, [queueEntry.id]);

    const getStatusLabel = () => {
        switch (status) {
            case 'waiting':
                return 'Aguardando';
            case 'in_progress':
                return 'Sendo Atendido';
            case 'done':
                return 'Atendimento Finalizado';
            default:
                return status;
        }
    };

    const getStatusColor = () => {
        switch (status) {
            case 'waiting':
                return 'bg-yellow-100 text-yellow-800';
            case 'in_progress':
                return 'bg-blue-100 text-blue-800';
            case 'done':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <>
            <Head title="Status da Fila" />

            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                        Sua Posição na Fila
                    </h1>

                    <div className="text-center mb-6">
                        <div className="text-6xl font-bold text-blue-600 mb-2">
                            {position}
                        </div>
                        <p className="text-gray-600">posição na fila</p>
                    </div>

                    <div className="mb-6">
                        <div className={`inline-block px-4 py-2 rounded-full ${getStatusColor()}`}>
                            {getStatusLabel()}
                        </div>
                    </div>

                    <div className="text-center text-sm text-gray-500">
                        ID: {queueEntry.id}
                    </div>
                </div>
            </div>
        </>
    );
}
