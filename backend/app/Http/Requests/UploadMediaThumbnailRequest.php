<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadMediaThumbnailRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'thumbnail' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    /**
     * Custom error messages for thumbnail upload validation.
     */
    public function messages(): array
    {
        return [
            'thumbnail.required' => 'Please select a thumbnail image file to upload.',
            'thumbnail.image' => 'The uploaded file must be a valid image.',
            'thumbnail.mimes' => 'Thumbnail must be a file of type: jpg, jpeg, png, webp.',
            'thumbnail.max' => 'Thumbnail size must not exceed 2MB (2048 KB).',
        ];
    }
}
