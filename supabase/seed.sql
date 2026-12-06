-- BookNest development seed data
-- Run after 001_schema.sql. This resets books, members, and issues.
-- Counts: 20 books (51 copies), 10 members, 8 loans (5 active, 3 overdue).

begin;

truncate table public.issues, public.members, public.books restart identity cascade;

insert into public.books
  (id, title, author, isbn, category, total_copies, available_copies)
values
  ('11111111-1111-4111-8111-000000000001', 'The Alchemist', 'Paulo Coelho', '9780061122415', 'Fiction', 3, 2),
  ('11111111-1111-4111-8111-000000000002', 'Sapiens', 'Yuval Noah Harari', '9780062316097', 'History', 2, 1),
  ('11111111-1111-4111-8111-000000000003', 'Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 4, 3),
  ('11111111-1111-4111-8111-000000000004', 'The Pragmatic Programmer', 'Andrew Hunt, David Thomas', '9780201616224', 'Technology', 3, 2),
  ('11111111-1111-4111-8111-000000000005', 'Atomic Habits', 'James Clear', '9780735211292', 'Self-help', 2, 1),
  ('11111111-1111-4111-8111-000000000006', 'Pride and Prejudice', 'Jane Austen', '9780141439518', 'Fiction', 3, 3),
  ('11111111-1111-4111-8111-000000000007', '1984', 'George Orwell', '9780451524935', 'Fiction', 2, 2),
  ('11111111-1111-4111-8111-000000000008', 'The Hobbit', 'J.R.R. Tolkien', '9780547928227', 'Fantasy', 4, 4),
  ('11111111-1111-4111-8111-000000000009', 'A Brief History of Time', 'Stephen Hawking', '9780553380163', 'Science', 2, 2),
  ('11111111-1111-4111-8111-000000000010', 'Thinking, Fast and Slow', 'Daniel Kahneman', '9780374533557', 'Psychology', 3, 3),
  ('11111111-1111-4111-8111-000000000011', 'The Lean Startup', 'Eric Ries', '9780307887894', 'Business', 2, 2),
  ('11111111-1111-4111-8111-000000000012', 'To Kill a Mockingbird', 'Harper Lee', '9780061120084', 'Fiction', 3, 3),
  ('11111111-1111-4111-8111-000000000013', 'The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 'Fiction', 2, 2),
  ('11111111-1111-4111-8111-000000000014', 'Educated', 'Tara Westover', '9780399590504', 'Memoir', 2, 2),
  ('11111111-1111-4111-8111-000000000015', 'The Design of Everyday Things', 'Don Norman', '9780465050659', 'Design', 2, 2),
  ('11111111-1111-4111-8111-000000000016', 'Introduction to Algorithms', 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', '9780262046305', 'Computer Science', 3, 3),
  ('11111111-1111-4111-8111-000000000017', 'The Catcher in the Rye', 'J.D. Salinger', '9780316769488', 'Fiction', 2, 2),
  ('11111111-1111-4111-8111-000000000018', 'Becoming', 'Michelle Obama', '9781524763138', 'Memoir', 2, 2),
  ('11111111-1111-4111-8111-000000000019', 'The Silent Patient', 'Alex Michaelides', '9781250301697', 'Thriller', 2, 2),
  ('11111111-1111-4111-8111-000000000020', 'Rich Dad Poor Dad', 'Robert T. Kiyosaki', '9781612680194', 'Finance', 3, 3);

insert into public.members (id, member_code, name, email, phone)
values
  ('22222222-2222-4222-8222-000000000001', 'BN-2024-001', 'Ayesha Rahman', 'ayesha.rahman@example.com', '01711000001'),
  ('22222222-2222-4222-8222-000000000002', 'BN-2024-002', 'Tanvir Hasan', 'tanvir.hasan@example.com', '01711000002'),
  ('22222222-2222-4222-8222-000000000003', 'BN-2024-003', 'Nusrat Jahan', 'nusrat.jahan@example.com', '01711000003'),
  ('22222222-2222-4222-8222-000000000004', 'BN-2024-004', 'Rafi Ahmed', 'rafi.ahmed@example.com', '01711000004'),
  ('22222222-2222-4222-8222-000000000005', 'BN-2024-005', 'Sadia Islam', 'sadia.islam@example.com', '01711000005'),
  ('22222222-2222-4222-8222-000000000006', 'BN-2024-006', 'Mahmud Karim', 'mahmud.karim@example.com', '01711000006'),
  ('22222222-2222-4222-8222-000000000007', 'BN-2024-007', 'Farhana Akter', 'farhana.akter@example.com', '01711000007'),
  ('22222222-2222-4222-8222-000000000008', 'BN-2024-008', 'Arif Chowdhury', 'arif.chowdhury@example.com', '01711000008'),
  ('22222222-2222-4222-8222-000000000009', 'BN-2024-009', 'Mehedi Hasan', 'mehedi.hasan@example.com', '01711000009'),
  ('22222222-2222-4222-8222-000000000010', 'BN-2024-010', 'Jannatul Ferdous', 'jannatul.ferdous@example.com', '01711000010');

-- Active loans: 3 overdue (member 1-3) and 2 current (member 4).
insert into public.issues
  (id, book_id, member_id, issue_date, due_date, return_date, fine_amount)
values
  ('33333333-3333-4333-8333-000000000001', '11111111-1111-4111-8111-000000000001', '22222222-2222-4222-8222-000000000001', current_date - 20, current_date - 6, null, 0),
  ('33333333-3333-4333-8333-000000000002', '11111111-1111-4111-8111-000000000002', '22222222-2222-4222-8222-000000000002', current_date - 30, current_date - 16, null, 0),
  ('33333333-3333-4333-8333-000000000003', '11111111-1111-4111-8111-000000000003', '22222222-2222-4222-8222-000000000003', current_date - 45, current_date - 31, null, 0),
  ('33333333-3333-4333-8333-000000000004', '11111111-1111-4111-8111-000000000004', '22222222-2222-4222-8222-000000000004', current_date - 3, current_date + 11, null, 0),
  ('33333333-3333-4333-8333-000000000005', '11111111-1111-4111-8111-000000000005', '22222222-2222-4222-8222-000000000004', current_date - 10, current_date + 4, null, 0);

-- Returned loans: one late with a 30 Tk fine, two on time.
insert into public.issues
  (id, book_id, member_id, issue_date, due_date, return_date, fine_amount)
values
  ('33333333-3333-4333-8333-000000000006', '11111111-1111-4111-8111-000000000006', '22222222-2222-4222-8222-000000000005', current_date - 40, current_date - 26, current_date - 20, 30),
  ('33333333-3333-4333-8333-000000000007', '11111111-1111-4111-8111-000000000001', '22222222-2222-4222-8222-000000000006', current_date - 20, current_date - 6, current_date - 10, 0),
  ('33333333-3333-4333-8333-000000000008', '11111111-1111-4111-8111-000000000007', '22222222-2222-4222-8222-000000000007', current_date - 14, current_date, current_date - 2, 0);

commit;
