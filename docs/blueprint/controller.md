# Blueprint: API Controller (`app/Http/Controllers/Api/`)

> **Aturan Kunci:** Mewarisi `App\Http\Controllers\Controller`. Controller tetap tipis: gunakan `FormRequest` (`$request->validated()`), return type `: JsonResponse`, dan gunakan `$this->success(...)` / `$this->error(...)` untuk envelope JSON seragam.

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\EntityRequest;
use App\Models\Entity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EntityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Entity::query();
        if ($request->boolean('active')) {
            $query->where('is_active', true);
        }

        return $this->success($query->get(), 'Entities retrieved successfully');
    }

    public function show(string $id): JsonResponse
    {
        $entity = Entity::find($id);
        if (! $entity) {
            return $this->error('Entity not found', 404);
        }

        return $this->success($entity, 'Entity retrieved successfully');
    }

    public function store(EntityRequest $request): JsonResponse
    {
        $data = $this->mapPayload($request->validated(), true);
        if (empty($data['id'])) {
            $data['id'] = 'ENT-'.Str::upper(Str::random(6));
        }

        $entity = Entity::create($data);

        return $this->success($entity, 'Entity created successfully', 201);
    }

    public function update(EntityRequest $request, string $id): JsonResponse
    {
        $entity = Entity::find($id);
        if (! $entity) {
            return $this->error('Entity not found', 404);
        }

        $entity->update($this->mapPayload($request->validated(), false));

        return $this->success($entity->fresh(), 'Entity updated successfully');
    }

    public function destroy(string $id): JsonResponse
    {
        $entity = Entity::find($id);
        if (! $entity) {
            return $this->error('Entity not found', 404);
        }

        $entity->delete();

        return $this->success(null, 'Entity deleted successfully');
    }

    private function mapPayload(array $validated, bool $isCreate): array
    {
        $mapped = [];
        foreach (['id', 'name', 'category', 'is_active'] as $field) {
            if (array_key_exists($field, $validated)) {
                $mapped[$field] = $validated[$field];
            }
        }

        if ($isCreate && ! array_key_exists('is_active', $mapped)) {
            $mapped['is_active'] = true;
        }

        return $mapped;
    }
}
```
