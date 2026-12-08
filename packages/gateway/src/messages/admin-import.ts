// Texts of the people and org-table imports a person reads on the import page of the panel (row errors, warnings) and
// the notes of a settings save: rendered per request by the one rule of request-locale.ts.
import { defineMessages } from "./define.ts";

export const ADMIN_IMPORT = defineMessages("gateway.admin-import", {
  department_has_no_code_the: {
    en: "department “{n}” has no code. The code was generated from the name ({slugify})",
    ru: "у подразделения «{n}» нет кода. Код создан из названия ({slugify})",
  },
  has_left_the_company_and: {
    en: "{login} has left the company and owned these spaces: {value}{value2}. Assign an owner in “Spaces”",
    ru: "{login} ушёл из компании и владел пространствами: {value}{value2}. Назначьте владельца в разделе «Пространства»",
  },
  manager_is_inactive: {
    en: "manager {manager} is inactive",
    ru: "руководитель {manager} неактивен",
  },
  manager_was_not_found_in: {
    en: "manager {manager} was not found in the import or in memory",
    ru: "руководитель {manager} не найден ни в загрузке, ни в памяти",
  },
  not_deactivated_last_admin_role: {
    en: "{value} not deactivated (last_admin_role): the last memory administrator stays active while no local administrator account or other memory administrator exists",
    ru: "{value} не деактивирован (last_admin_role): последний администратор памяти остаётся активным, пока нет ни локальной учётной записи администратора, ни другого администратора памяти",
  },
  the_export_does_not_affect: {
    en: "the export does not affect demo personas: {demo_left}",
    ru: "выгрузка не затрагивает демонстрационных персонажей: {demo_left}",
  },
  rows_for_department_list_different: {
    en: "rows for department {code} list different parent departments ({value}, {parent}). The last one was used: {parent2}",
    ru: "в строках подразделения {code} указаны разные вышестоящие подразделения ({value}, {parent}). Использовано последнее: {parent2}",
  },
  parent_department_was_not_found: {
    en: "parent department {parent} was not found in the upload or in the memory. No parent was set for {code}",
    ru: "вышестоящее подразделение {parent} не найдено ни в загрузке, ни в памяти. Для {code} оно не задано",
  },
  department_has_no_department_code: {
    en: "department “{department}” has no department_code. The code was generated from the name ({slugify}), rows: {value}",
    ru: "у подразделения «{department}» нет department_code. Код создан из названия ({slugify}), строки: {value}",
  },
  identifier_is_already_linked_to: {
    en: "identifier {system}:{external} is already linked to a different person",
    ru: "идентификатор {system}:{external} уже привязан к другому человеку",
  },
  identities_ad_is_not_an: {
    en: "identities: ad:{value} is not an objectGUID (format 3f2504e0-4f89-11d3-9a0c-0305e82c3301, without braces)",
    ru: "identities: ad:{value} не является objectGUID (формат 3f2504e0-4f89-11d3-9a0c-0305e82c3301, без фигурных скобок)",
  },
  identities_requires_system_and_external: {
    en: "identities requires system and external_id",
    ru: "для identities нужны system и external_id",
  },
  department_was_inactive_the_org: {
    en: "department {code} was inactive. The org table import reactivated it",
    ru: "подразделение {code} было неактивно. Загрузка орг-таблицы активировала его снова",
  },
  department_is_inactive_a_test: {
    en: "department {code} is inactive. A test row cannot reactivate it",
    ru: "подразделение {code} неактивно. Тестовая строка не может активировать его снова",
  },
  a_directory_sign_in_created: {
    en: "a directory sign-in created a profile with this login during the import. Try importing again",
    ru: "вход через каталог создал профиль с этим логином во время загрузки. Загрузите ещё раз",
  },
  employee_id_already_belongs_to: {
    en: "employee ID {employee_id} already belongs to {from}. The login changed from {from} to {login}. If the person did not change their last name or e-mail address, correct the employee ID",
    ru: "табельный номер {employee_id} уже принадлежит {from}. Логин изменился с {from} на {login}. Если у человека не менялись фамилия и адрес почты, исправьте табельный номер",
  },
  already_has_a_different_employee: {
    en: "{login} already has a different employee_id ({employee_id}). The export cannot change the employee ID",
    ru: "у {login} уже другой employee_id ({employee_id}). Выгрузка не может изменить табельный номер",
  },
  employee_id_belongs_to_a: {
    en: "employee_id {employee_id} belongs to a different person ({login})",
    ru: "employee_id {employee_id} принадлежит другому человеку ({login})",
  },
  department_is_listed_as_its: {
    en: "department {department_code} is listed as its own parent department",
    ru: "подразделение {department_code} указано как собственное вышестоящее",
  },
  the_person_is_their_own: {
    en: "the person is their own manager (manager_login). Leave this field blank for the head of the company",
    ru: "человек указан как собственный руководитель (manager_login). У руководителя компании оставьте это поле пустым",
  },
  active_must_be_a_boolean: {
    en: "active must be a boolean value, not a string",
    ru: "active должно быть логическим значением (boolean), а не строкой",
  },
  employee_id_appears_more_than: {
    en: "employee ID {employee_id} appears more than once in the import (rows {rows_text}). Each employee must have a unique ID",
    ru: "табельный номер {employee_id} встречается в загрузке больше одного раза (строки {rows_text}). У каждого сотрудника номер должен быть уникальным",
  },
  login_e_mail_address_and: {
    en: "login (e-mail address) and display_name are required",
    ru: "login (адрес почты) и display_name обязательны",
  },
  login_appears_more_than_once: {
    en: "login appears more than once in the import. Row {value} takes precedence and this row was skipped",
    ru: "login встречается в загрузке больше одного раза. Приоритет у строки {value}, эта строка пропущена",
  },
  org_owner_login_person_not: {
    en: "org_owner_login {login}: person not found or inactive. No Company knowledge owner was assigned",
    ru: "org_owner_login {login}: человек не найден или неактивен. Владелец «Общих знаний компании» не назначен",
  },
  other_departments_without_an_active: {
    en: "other departments without an active department head or assigned owner: {value}. See the report for the full list",
    ru: "другие подразделения без активного руководителя или назначенного владельца: {value}. Полный список — в отчёте",
  },
  reactivation_late: {
    en: "The import would make the reactivated profiles of former managers the custodians of their former reports’ records. Confirm the managers’ return. Nothing changed",
    ru: "После этой загрузки вернувшиеся профили бывших руководителей станут хранителями записей их бывших подчинённых. Подтвердите возвращение руководителей. Ничего не изменено",
  },
  custodian_operator_row: {
    en: "the row lists you, the memory administrator, as the former employee’s manager, but their profile lists a different manager. This would make you the custodian of their records. Leave the manager blank or correct the row. You can assign a custodian in the employee’s profile",
    ru: "в строке вы, администратор памяти, указаны руководителем бывшего сотрудника, а в его профиле указан другой руководитель. Так вы стали бы хранителем его записей. Оставьте руководителя пустым или исправьте строку. Хранителя можно назначить в профиле сотрудника",
  },
  custodian_operator_unlinked_row: {
    en: "the row lists a different manager for the former employee than their profile, and “Administrator access” does not list you. The memory cannot check whether you would become the custodian of their records. List yourself in “Administrator access” and import again, or leave the manager blank",
    ru: "в строке у бывшего сотрудника указан другой руководитель, чем в его профиле, а в разделе «Кто администратор» вас нет. Память не может проверить, станете ли вы хранителем его записей. Добавьте себя в «Кто администратор» и загрузите ещё раз либо оставьте руководителя пустым",
  },
  last_admin_row: {
    en: "this is the last memory administrator (last_admin_role): the card is not deactivated, since the installation would have none and could then be recovered only on the server. Grant the role to another person first",
    ru: "это последний администратор памяти (last_admin_role): карточка не деактивирована, иначе в установке не осталось бы администратора и восстановить её можно было бы только на сервере. Сначала выдайте эту роль другому человеку",
  },
  reactivation_confirm: {
    en: "the employee is inactive{since}, {why}. Reactivate the existing profile only if it is the same person: the employee ID matches or their return has been confirmed",
    ru: "сотрудник неактивен{since}, {why}. Активируйте существующий профиль снова, только если это тот же человек: совпадает табельный номер или его возвращение подтверждено",
  },
  reactivation_why_manager: {
    en: "they manage former employees whose records are retained",
    ru: "он руководит бывшими сотрудниками, чьи записи сохранены",
  },
  reactivation_why_meetings: {
    en: "their meetings were handed over to other employees and will be returned to them",
    ru: "его встречи переданы другим сотрудникам и будут возвращены ему",
  },
  reactivation_why_kept: {
    en: "their records are retained",
    ru: "его записи сохранены",
  },
  identity_verified_ignored: {
    en: "identity link {idn}: the org table cannot set verified. The link was saved as unverified. Only the person’s own sign-in can verify it. Already verified links stay verified",
    ru: "привязка {idn}: орг-таблица не может задать verified. Привязка сохранена как непроверенная. Подтвердить её может только собственный вход человека. Уже подтверждённые привязки остаются подтверждёнными",
  },
  custodian_operator_warning: {
    en: "under this rule you would become the custodian of former employees’ records ({logins}) because you imported or signed off on the org table as memory administrator. Administration gives no read access. The import was rejected and nothing changed. Assign a different custodian in the employee’s profile or correct the managers in the org table",
    ru: "по этому правилу вы стали бы хранителем записей бывших сотрудников ({logins}), потому что загрузили или подписали орг-таблицу как администратор памяти. Администрирование не даёт доступа на чтение. Загрузка отклонена, ничего не изменено. Назначьте другого хранителя в профиле сотрудника или исправьте руководителей в орг-таблице",
  },
  and_more: {
    en: " and {n} more",
    ru: " и ещё {n}",
  },
  custody_manager_missing: {
    en: "manager {manager} was not found in the import or in memory. The department head will be the custodian of the former employee’s records unless you assign someone. If {manager} appears in memory later, assign them in the employee’s profile if they should become the custodian",
    ru: "руководитель {manager} не найден ни в загрузке, ни в памяти. Хранителем записей бывшего сотрудника станет руководитель подразделения, если вы не назначите другого. Если {manager} появится в памяти позже, назначьте его в профиле сотрудника, когда он должен стать хранителем",
  },
  custody_manager_late: {
    en: "manager address {manager} first appeared in memory after the employee left. The manager will not automatically become the custodian of the employee’s records. If this is the correct manager, assign them in the employee’s profile",
    ru: "адрес руководителя {manager} появился в памяти только после ухода сотрудника. Руководитель не станет хранителем записей сотрудника автоматически. Если это нужный руководитель, назначьте его в профиле сотрудника",
  },
  custody_detached: {
    en: "{to} is listed in the org table as former employee {person}’s manager, but the address was new to memory. An employee has now changed their e-mail address ({from} → {to}), and {rest}",
    ru: "{to} указан в орг-таблице руководителем бывшего сотрудника {person}, но этого адреса в памяти не было. Теперь у сотрудника изменился адрес почты ({from} → {to}), и {rest}",
  },
  custody_detached_snapshot: {
    en: "they will not automatically become the custodian of {person}’s records. If they are {person}’s manager, assign them as custodian in {person}’s profile",
    ru: "он не станет хранителем записей {person} автоматически. Если он руководитель {person}, назначьте его хранителем в профиле {person}",
  },
  custody_detached_chain: {
    en: "they will not automatically become custodian through {person} in the management chain. If they are the correct manager, assign the custodian manually in the former employee’s profile",
    ru: "он не станет хранителем автоматически через {person} в цепочке руководителей. Если это нужный руководитель, назначьте хранителя вручную в профиле бывшего сотрудника",
  },
  identities_requires: {
    en: "identities requires system and external_id",
    ru: "для identities нужны system и external_id",
  },
  identities_not_guid: {
    en: "identities: ad:{id} is not an objectGUID (format 3f2504e0-4f89-11d3-9a0c-0305e82c3301, without braces)",
    ru: "identities: ad:{id} не является objectGUID (формат 3f2504e0-4f89-11d3-9a0c-0305e82c3301, без фигурных скобок)",
  },
  department_without_head: {
    en: "department space “{name}” has no active department head. Until it has one, the memory administrator manages the space. Assign a department head in the staff list using the department role, or assign a space owner in “Spaces”",
    ru: "у пространства подразделения «{name}» нет активного руководителя подразделения. Пока его нет, пространством управляет администратор памяти. Назначьте руководителя подразделения в списке сотрудников ролью подразделения или назначьте владельца пространства в разделе «Пространства»",
  },
  mass_deactivation: {
    en: "The full export will deactivate {will} of {total} active employees, more than {pct} (setting access.mass_deactivation_share). This can happen when the file is corrupt.",
    ru: "Полная выгрузка деактивирует {will} из {total} активных сотрудников, больше {pct} (настройка access.mass_deactivation_share). Так бывает, если файл повреждён.",
  },
  deactivation_changed: {
    en: "You confirmed deactivating {confirmed} people, but the full export will deactivate {will} of {total} active employees. The group has changed.",
    ru: "Вы подтвердили деактивацию {confirmed} человек, но полная выгрузка деактивирует {will} из {total} активных сотрудников. Состав группы изменился.",
  },
  given_name_type: {
    en: "given name (attrs.given_name) must be a string or null",
    ru: "имя (attrs.given_name) должно быть строкой или null",
  },
  given_name_long: {
    en: "given name (attrs.given_name) must be no longer than 100 characters",
    ru: "имя (attrs.given_name) не должно быть длиннее 100 символов",
  },
  rows_and: {
    en: "{list} and {last}",
    ru: "{list} и {last}",
  },
});
