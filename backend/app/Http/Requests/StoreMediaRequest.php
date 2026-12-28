<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255', 'unique:media,title'],
            'type' => ['required', 'string', 'in:movie,series,podcast,book,music'],
            'genre' => ['required', 'string', 'max:100'],
            'duration' => ['required', 'integer', 'min:1'],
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
            'title.required' => 'Media title is required.',
            'title.unique' => 'A media item with this title already exists.',
            'type.required' => 'Media type is required.',
            'type.in' => 'Media type must be one of: movie, series, podcast, book, music.',
            'genre.required' => 'Media genre is required.',
            'duration.required' => 'Duration in minutes is required.',
            'duration.integer' => 'Duration must be an integer number of minutes.',
            'duration.min' => 'Duration must be at least 1 minute.',
            'thumbnail.image' => 'Thumbnail must be a valid image file.',
            'thumbnail.mimes' => 'Thumbnail must be a file of type: jpg, jpeg, png, webp.',
            'thumbnail.max' => 'Thumbnail size must not exceed 2MB (2048 KB).',
        ];
    }
}
