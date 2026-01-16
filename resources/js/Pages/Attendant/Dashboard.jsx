import { Head, router, useForm } from '@inertiajs/react';
import { useEffect } from 'react';

export default function Dashboard({ queueEntries }) {
    const { post, processing } = useForm();

    useEffect(() => {
        // Laravel Echo será configurado aqui
        // Escutar eventos do canal queue.attendants
    }, []);

    const handleCallNext = () => {
        post(route('attendant.call-next'));
    };

    const handleFinish = (queueEntryId) => {
        post(route('attendant.finish', queueEntryId));
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'waiting':
                return 'Aguardando';
            case 'in_progress':
                return 'Em Atendimento';
            case 'done':
                return 'Finalizado';
            default:
                return status;
        }
    };

    const getStatusColor = (status) => {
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
            <Head title="Dashboard do Atendente" />

            <div className="min-h-screen bg-gray-100 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h1 className="text-3xl font-bold text-gray-900">
                                Fila de Atendimento
                            </h1>
                            <button
                                onClick={handleCallNext}
                                disabled={processing}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Chamar Próximo
                            </button>
                        </div>

                        {queueEntries.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                Nenhum cliente na fila no momento.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Posição
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                ID
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Entrada
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Ações
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {queueEntries.map((entry) => (
                                            <tr key={entry.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {entry.position}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    #{entry.id}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                                            entry.status
                                                        )}`}
                                                    >
                                                        {getStatusLabel(entry.status)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(entry.created_at).toLocaleTimeString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {entry.status === 'in_progress' && (
                                                        <button
                                                            onClick={() => handleFinish(entry.id)}
                                                            className="text-green-600 hover:text-green-900 font-medium"
                                                        >
                                                            Finalizar
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
