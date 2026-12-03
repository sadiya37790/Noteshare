-- ============================================================
-- NoteShare – Seed 18 Engineering Notes & Question Papers
-- Run this in Supabase SQL Editor after 001_initial.sql.
-- Safe to re-run (idempotent via ON CONFLICT DO NOTHING).
-- ============================================================

do $$
declare
  v_community_id uuid := '00000000-0000-0000-0000-000000000001';
begin
  -- Ensure a community contributor user/profile exists
  if not exists (select 1 from auth.users where id = v_community_id) then
    insert into auth.users (
      id, instance_id, aud, role, email,
      raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at
    ) values (
      v_community_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'community@noteshare.local',
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"NoteShare Community"}'::jsonb,
      now(),
      now()
    );
  end if;

  insert into public.profiles (id, name, avatar_url)
  values (v_community_id, 'NoteShare Community', null)
  on conflict (id) do update set name = 'NoteShare Community';

  insert into public.notes (
    id, user_id, title, description, branch, semester, subject,
    unit, type, exam_year, file_urls, helpful_count, download_count, is_hidden, created_at
  ) values
    ('11111111-1111-4111-8111-000000000001', v_community_id, 'Data Structures & Algorithms - Trees & Graphs', 'Complete exam-ready notes covering binary search trees, AVL rotations, BFS/DFS, Dijkstra, and MST algorithms.', 'CSE', 3, 'Data Structures and Algorithms', 'Unit 3 & 4', 'notes', null, array['/seed/cse-dsa-trees-graphs.pdf'], 42, 184, false, now() - interval '1 days'),
    ('11111111-1111-4111-8111-000000000002', v_community_id, 'Operating Systems - CPU Scheduling & Deadlocks', 'Concise revision sheet on FCFS, SJF, Round Robin, semaphores, and Banker algorithm for deadlocks.', 'CSE', 4, 'Operating Systems', 'Unit 2', 'notes', null, array['/seed/cse-os-scheduling-deadlocks.pdf'], 35, 149, false, now() - interval '2 days'),
    ('11111111-1111-4111-8111-000000000003', v_community_id, 'Database Management Systems End-Sem Paper 2024', 'Previous year university question paper covering ER diagrams, normalization (1NF-BCNF), SQL queries, and B+ trees.', 'CSE', 5, 'Database Management Systems', 'Full Syllabus', 'paper', 2024, array['/seed/cse-dbms-paper-2024.pdf'], 29, 162, false, now() - interval '3 days'),
    ('11111111-1111-4111-8111-000000000004', v_community_id, 'Computer Networks - TCP/IP, Subnetting & Routing', 'OSI vs TCP/IP stack, IPv4 CIDR subnetting solved examples, congestion control, and OSPF/BGP summary.', 'CSE', 6, 'Computer Networks', 'Unit 3 & 4', 'notes', null, array['/seed/cse-cn-tcp-routing.pdf'], 27, 118, false, now() - interval '4 days'),
    ('11111111-1111-4111-8111-000000000005', v_community_id, 'Digital Logic Design - K-Maps & Flip-Flops', 'Boolean algebra simplification, 4-variable Karnaugh maps, multiplexers, counters, and FSM state tables.', 'ECE', 3, 'Digital Electronics', 'Unit 1 & 2', 'notes', null, array['/seed/ece-digital-logic-kmap.pdf'], 31, 130, false, now() - interval '5 days'),
    ('11111111-1111-4111-8111-000000000006', v_community_id, 'Signals & Systems End-Sem Question Paper 2024', '2024 university exam paper covering LTI systems, Fourier Transform, Laplace ROC, and Z-Transform.', 'ECE', 4, 'Signals and Systems', 'Full Syllabus', 'paper', 2024, array['/seed/ece-signals-systems-paper-2024.pdf'], 22, 95, false, now() - interval '6 days'),
    ('11111111-1111-4111-8111-000000000007', v_community_id, 'Microprocessors 8086 Architecture & Assembly', 'BIU and EU block diagram, physical 20-bit address calculation, addressing modes, and 8255 PPI interfacing.', 'ECE', 5, 'Microprocessors and Microcontrollers', 'Unit 1 & 2', 'notes', null, array['/seed/ece-8086-microprocessors.pdf'], 19, 88, false, now() - interval '7 days'),
    ('11111111-1111-4111-8111-000000000008', v_community_id, 'Control Systems - Bode Plots, Routh & Root Locus', 'Stability criteria, gain/phase margins, steady-state error constants Kp/Kv/Ka, and PID tuning rules.', 'EEE', 4, 'Control Systems', 'Unit 3 & 4', 'notes', null, array['/seed/eee-control-systems-bode.pdf'], 24, 104, false, now() - interval '8 days'),
    ('11111111-1111-4111-8111-000000000009', v_community_id, 'Power Electronics University Exam Paper 2023', 'Previous year paper covering SCR triggering, single/three-phase controlled rectifiers, choppers, and PWM inverters.', 'EEE', 6, 'Power Electronics', 'Full Syllabus', 'paper', 2023, array['/seed/eee-power-electronics-paper-2023.pdf'], 18, 79, false, now() - interval '9 days'),
    ('11111111-1111-4111-8111-000000000010', v_community_id, 'Engineering Thermodynamics - Laws, Entropy & Cycles', 'First & second law formulations, Carnot/Otto/Diesel/Rankine cycles, T-s diagrams, and solved numericals.', 'MECH', 3, 'Engineering Thermodynamics', 'Unit 1 to 3', 'notes', null, array['/seed/mech-thermodynamics-laws-cycles.pdf'], 26, 112, false, now() - interval '10 days'),
    ('11111111-1111-4111-8111-000000000011', v_community_id, 'Fluid Mechanics - Kinematics, Bernoulli & Pipe Flow', 'Fluid properties, continuity equation, Bernoulli applications, Darcy-Weisbach head loss, and boundary layers.', 'MECH', 4, 'Fluid Mechanics', 'Unit 2 & 3', 'notes', null, array['/seed/mech-fluid-mechanics-bernoulli.pdf'], 21, 91, false, now() - interval '11 days'),
    ('11111111-1111-4111-8111-000000000012', v_community_id, 'Heat & Mass Transfer Question Paper 2024', 'End-semester question paper covering conduction through composite walls, fins, LMTD heat exchangers, and radiation.', 'MECH', 6, 'Heat and Mass Transfer', 'Full Syllabus', 'paper', 2024, array['/seed/mech-heat-transfer-paper-2024.pdf'], 16, 68, false, now() - interval '12 days'),
    ('11111111-1111-4111-8111-000000000013', v_community_id, 'Strength of Materials - SFD, BMD & Bending Stress', 'Shear force & bending moment diagrams for cantilevers and simply supported beams, torsion, and Euler columns.', 'CIVIL', 3, 'Strength of Materials', 'Unit 2 & 3', 'notes', null, array['/seed/civil-som-sfd-bmd.pdf'], 23, 97, false, now() - interval '13 days'),
    ('11111111-1111-4111-8111-000000000014', v_community_id, 'Structural Analysis End-Sem Question Paper 2023', '2023 exam paper with slope-deflection, moment distribution method, influence line diagrams, and arches.', 'CIVIL', 5, 'Structural Analysis', 'Full Syllabus', 'paper', 2023, array['/seed/civil-structural-analysis-paper-2023.pdf'], 15, 64, false, now() - interval '14 days'),
    ('11111111-1111-4111-8111-000000000015', v_community_id, 'Object-Oriented Programming with Java - Collections & Streams', 'Polymorphism, exception handling, multithreading, ArrayList vs HashMap internals, and Java 8 Streams.', 'IT', 4, 'Object Oriented Programming', 'Unit 3 & 4', 'notes', null, array['/seed/it-java-oop-collections.pdf'], 28, 121, false, now() - interval '15 days'),
    ('11111111-1111-4111-8111-000000000016', v_community_id, 'Web Engineering - HTTP, REST APIs & Modern React', 'HTTP methods & status codes, REST principles, JWT vs cookie sessions, SSR/CSR, and React hooks guide.', 'IT', 5, 'Web Engineering', 'Unit 4', 'notes', null, array['/seed/it-web-engineering-rest-react.pdf'], 33, 141, false, now() - interval '16 days'),
    ('11111111-1111-4111-8111-000000000017', v_community_id, 'Software Engineering University Paper 2024', 'Question paper covering Agile/Scrum, SRS documentation, COCOMO estimation, UML diagrams, and testing strategies.', 'IT', 6, 'Software Engineering', 'Full Syllabus', 'paper', 2024, array['/seed/it-software-engineering-paper-2024.pdf'], 20, 85, false, now() - interval '17 days'),
    ('11111111-1111-4111-8111-000000000018', v_community_id, 'Engineering Mathematics I - Matrices & Calculus', 'Eigenvalues, Cayley-Hamilton theorem, partial derivatives, Taylor series, and multiple integrals.', 'Other', 1, 'Engineering Mathematics I', 'Unit 1 & 2', 'notes', null, array['/seed/other-eng-math-1-matrices-calculus.pdf'], 39, 175, false, now() - interval '18 days')
  on conflict (id) do nothing;
end $$;
