
import { expect } from '@playwright/test';
import { test } from '@playwright/test';


function reverseString(str) {
    return str.split('').reverse().join('');
}

test.describe('reverseString', () => {
    test('should reverse a string', () => {
        expect(reverseString('hello')).toBe('olleh');
    });

    test('should handle an empty string', () => {
        expect(reverseString('')).toBe('');
    });

    test('should handle a single character', () => {
        expect(reverseString('a')).toBe('a');
    });

    test('should handle a palindrome', () => {
        expect(reverseString('madam')).toBe('madam');
    });
});