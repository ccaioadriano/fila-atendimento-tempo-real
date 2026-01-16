<?php

namespace App\Services;

use App\Events\ClientJoinedQueue;
use App\Events\NextClientCalled;
use App\Events\QueueReordered;
use App\Events\ServiceFinished;
use App\Models\QueueEntry;
use Illuminate\Support\Facades\DB;

class QueueService
{
    /**
     * Insere um cliente na fila
     */
    public function joinQueue(): QueueEntry
    {
        return DB::transaction(function () {
            $position = $this->calculatePosition();
            
            $queueEntry = QueueEntry::create([
                'status' => QueueEntry::STATUS_WAITING,
                'position' => $position,
            ]);

            event(new ClientJoinedQueue($queueEntry));

            return $queueEntry;
        });
    }

    /**
     * Calcula a posição do próximo cliente na fila
     */
    public function calculatePosition(): int
    {
        $lastEntry = QueueEntry::where('status', QueueEntry::STATUS_WAITING)
            ->orderBy('position', 'desc')
            ->first();

        return $lastEntry ? $lastEntry->position + 1 : 1;
    }

    /**
     * Reordena a fila após uma remoção
     */
    public function reorderQueue(): void
    {
        DB::transaction(function () {
            $waitingEntries = QueueEntry::where('status', QueueEntry::STATUS_WAITING)
                ->orderBy('position', 'asc')
                ->get();

            foreach ($waitingEntries as $index => $entry) {
                $newPosition = $index + 1;
                if ($entry->position !== $newPosition) {
                    $entry->update(['position' => $newPosition]);
                }
            }

            if ($waitingEntries->isNotEmpty()) {
                event(new QueueReordered());
            }
        });
    }

    /**
     * Chama o próximo cliente da fila
     */
    public function callNext(): ?QueueEntry
    {
        return DB::transaction(function () {
            $nextEntry = QueueEntry::where('status', QueueEntry::STATUS_WAITING)
                ->orderBy('position', 'asc')
                ->first();

            if (!$nextEntry) {
                return null;
            }

            $nextEntry->update([
                'status' => QueueEntry::STATUS_IN_PROGRESS,
            ]);

            event(new NextClientCalled($nextEntry));

            return $nextEntry;
        });
    }

    /**
     * Finaliza o atendimento de um cliente
     */
    public function finishService(QueueEntry $queueEntry): void
    {
        DB::transaction(function () use ($queueEntry) {
            $queueEntry->update([
                'status' => QueueEntry::STATUS_DONE,
            ]);

            event(new ServiceFinished($queueEntry));

            // Reordena a fila após finalizar
            $this->reorderQueue();
        });
    }
}
