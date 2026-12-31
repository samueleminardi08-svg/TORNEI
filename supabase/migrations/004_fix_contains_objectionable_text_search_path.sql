-- Fix mutable search_path lint on private.contains_objectionable_text
alter function private.contains_objectionable_text(text) set search_path = '';
