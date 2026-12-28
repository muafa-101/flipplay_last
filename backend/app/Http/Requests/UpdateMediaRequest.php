<?php

namespace App\Http\Requests;

use App\Models\Media;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMediaRequest extends FormRequest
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
        $media = $this->route('medium') ?? $this->route('media');
        $mediaId = $media instanceof Media ? $media->id : $media;

        return [
            'title' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('media', 'title')->ignore($mediaId),
            ],
            'type' => ['sometimes', 'required', 'string', 'in:movie,series,podcast,book,music'],
            'genre' => ['sometimes', 'required', 'string', 'max:100'],
            'duration' => ['sometimes', 'required', 'integer', 'min:1'],
            'director' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    /**
     * Custom error messages for validation failures.
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Media title cannot be empty.',
            'title.unique' => 'A media item with this title already exists.',
            'type.in' => 'Media type must be one of: movie, series, podcast, book, music.',
            'duration.integer' => 'Duration must be an integer number of minutes.',
            'duration.min' => 'Duration must be at least 1 minute.',
            'thumbnail.image' => 'Thumbnail must be a valid image file.',
            'thumbnail.mimes' => 'Thumbnail must be a file of type: jpg, jpeg, png, webp.',
            'thumbnail.max' => 'Thumbnail size must not exceed 2MB (2048 KB).',
        ];
    }
}
