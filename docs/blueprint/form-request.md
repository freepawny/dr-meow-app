# Blueprint: Form Request Validation (`app/Http/Requests/`)

> **Aturan Kunci:** Isolasikan seluruh aturan validasi di `FormRequest`. Bedakan validasi `POST` vs `PUT`/`PATCH` untuk field *immutable* dan override `failedValidation()` agar selalu melempar HTTP `422` dalam format `ApiResponse::error`.

```php
<?php

namespace App\Http\Requests;

use App\Traits\ApiResponse;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class EntityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('put') || $this->isMethod('patch');

        return [
            'id' => ['nullable', 'string', 'max:100', Rule::when($isUpdate, ['prohibited'])],
            'parent_id' => [
                'string',
                Rule::when(
                    $isUpdate,
                    ['prohibited'],
                    ['required', Rule::exists('parents', 'id')]
                ),
            ],
            'name' => [$isUpdate ? 'sometimes' : 'required', 'string', 'max:100'],
            'category' => [$isUpdate ? 'sometimes' : 'required', Rule::in(['alpha', 'beta'])],
            'amount' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(
            ApiResponse::error(
                'Validasi input gagal',
                422,
                $validator->errors()->toArray()
            )
        );
    }
}
```
