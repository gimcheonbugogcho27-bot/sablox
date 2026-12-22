-- 관리자 계정도 거래소(경매·교환)를 쓸 수 있게 해요. 친구끼리만 교환, 금액 한도 등 다른 규칙은 그대로예요.
do $$
declare r record; src text;
begin
  for r in select oid, proname from pg_proc where pronamespace = 'public'::regnamespace
    and proname in ('auction_create','auction_bid','trade_offer','trade_respond','friend_tradables','my_tradables') loop
    src := pg_get_functiondef(r.oid);
    src := replace(src, 'if is_admin() then return ''admin''; end if;', '');
    src := replace(src, 'if is_admin() or exists(select 1 from profiles where id=t.from_id and false) then return ''admin''; end if;', '');
    src := replace(src, 'if exists(select 1 from admins where user_id=t.from_id) then return ''admin''; end if;', '');
    src := replace(src, ' or is_admin() then return; end if;', ' then return; end if;');
    src := replace(src, ' and not is_admin()', '');
    execute src;
  end loop;
end $$;
