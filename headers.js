// Which header declares each std:: name used in a snippet. build.js infers a snippet's
// #include list from this map, so add a name here when a build reports it as missing.
const H={};const reg=(h,n)=>n.split(' ').forEach(x=>H[x]=h);
reg('algorithm','for_each transform copy copy_backward fill_n generate generate_n replace replace_if remove_if rotate shuffle sample stable_partition partition is_sorted is_partitioned find_if find_if_not count_if search mismatch equal lexicographical_compare merge inplace_merge set_union set_intersection set_difference includes unique_copy adjacent_find sort_heap is_heap move_backward minmax');
reg('numeric','reduce transform_reduce inclusive_scan exclusive_scan adjacent_difference inner_product');
reg('functional','invoke bind_front ref cref reference_wrapper identity equal_to not_fn plus minus multiplies bad_function_call');
reg('ranges','views dangling borrowed_range');reg('functional','less_equal greater_equal');reg('ratio','ratio micro milli nano kilo mega');reg('span','as_bytes as_writable_bytes');reg('cmath','signbit');reg('utility','in_range index_sequence_for');reg('execution','execution');
reg('thread','thread jthread this_thread');reg('mutex','mutex lock_guard unique_lock scoped_lock once_flag call_once recursive_mutex timed_mutex adopt_lock defer_lock');
reg('shared_mutex','shared_mutex shared_lock');reg('condition_variable','condition_variable condition_variable_any cv_status');
reg('atomic','atomic atomic_flag atomic_ref memory_order memory_order_relaxed memory_order_acquire memory_order_release memory_order_acq_rel memory_order_seq_cst atomic_thread_fence');
reg('future','future promise async packaged_task launch shared_future future_status');reg('stop_token','stop_token stop_source stop_callback');
reg('latch','latch');reg('barrier','barrier');reg('semaphore','counting_semaphore binary_semaphore');
reg('new','bad_alloc nothrow align_val_t launder hardware_destructive_interference_size hardware_constructive_interference_size');
reg('memory','allocator allocator_traits construct_at destroy_at destroy_n uninitialized_copy uninitialized_default_construct addressof align enable_shared_from_this default_delete static_pointer_cast dynamic_pointer_cast to_address owner_less');
reg('memory_resource','pmr');reg('cstddef','byte max_align_t nullptr_t');reg('cstdint','intptr_t uintptr_t int_fast32_t uint_least8_t');reg('cstring','memcpy memmove memset strlen');
reg('cstdio','printf snprintf puts FILE fopen fclose fputs fprintf remove');reg('cstdlib','malloc free exit atoi getenv abort');reg('cassert','assert');
reg('bit','bit_cast endian');reg('variant','monostate bad_variant_access variant_size_v');reg('any','any any_cast bad_any_cast make_any');reg('optional','bad_optional_access make_optional');
reg('exception','exception exception_ptr current_exception rethrow_exception terminate throw_with_nested rethrow_if_nested nested_exception uncaught_exceptions');
reg('stdexcept','out_of_range invalid_argument overflow_error underflow_error length_error domain_error range_error');
reg('system_error','error_code errc system_error error_category make_error_code generic_category system_category');
reg('chrono','chrono');reg('random','mt19937 mt19937_64 random_device uniform_int_distribution uniform_real_distribution normal_distribution bernoulli_distribution seed_seq');
reg('iostream','cout cin cerr clog endl');reg('ostream','ostream flush');reg('istream','istream ws');reg('fstream','ifstream ofstream fstream');reg('ios','ios ios_base hex dec boolalpha streamsize');reg('iomanip','setw setprecision setfill quoted');
reg('sstream','stringstream');reg('string','u8string u16string u32string wstring stod stof stoll stoull stol char_traits');reg('charconv','to_chars from_chars chars_format');reg('format','format format_to formatter vformat make_format_args format_string');
reg('filesystem','filesystem');reg('source_location','source_location');reg('typeinfo','type_info');reg('typeindex','type_index');reg('coroutine','coroutine_handle suspend_always suspend_never coroutine_traits noop_coroutine');
reg('initializer_list','initializer_list');reg('utility','as_const declval index_sequence make_index_sequence integer_sequence in_place in_place_type piecewise_construct to_underlying cmp_less cmp_equal unreachable');reg('tuple','apply make_from_tuple forward_as_tuple tuple_size_v tuple_element_t get ignore');
reg('concepts','integral floating_point signed_integral unsigned_integral invocable predicate regular copyable movable equality_comparable totally_ordered assignable_from constructible_from default_initializable');
reg('compare','strong_ordering weak_ordering partial_ordering compare_three_way');reg('iterator','begin end size data empty inserter front_inserter reverse_iterator istream_iterator ostream_iterator random_access_iterator input_iterator forward_iterator contiguous_iterator iterator_traits iter_value_t');
reg('cmath','fabs abs isnan isinf isfinite sin cos atan2 exp log fmod round lround nextafter');reg('limits','numeric_limits');reg('climits','INT_MAX');reg('cerrno','errno');

reg('vector','vector');reg('string','string to_string stoi getline');reg('unordered_map','unordered_map');reg('unordered_set','unordered_set');reg('map','map');reg('set','set multiset');
reg('stack','stack');reg('queue','queue priority_queue');reg('deque','deque');reg('list','list');reg('forward_list','forward_list');reg('array','array');
reg('algorithm','sort stable_sort reverse max min minmax max_element min_element minmax_element lower_bound upper_bound binary_search partition_point unique nth_element partial_sort next_permutation make_heap pop_heap clamp find any_of copy_n');
reg('numeric','accumulate partial_sum iota gcd lcm midpoint');reg('functional','function greater less hash bit_xor');reg('utility','pair move swap exchange');
reg('limits','numeric_limits');reg('memory','unique_ptr make_unique shared_ptr make_shared weak_ptr');reg('cstddef','size_t');reg('iterator','prev next back_inserter');
reg('cctype','isalnum tolower');reg('cstdint','int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t');reg('bit','popcount countr_zero bit_width has_single_bit');reg('bitset','bitset');reg('cmath','sqrt llround hypot');reg('cstdlib','abs');
reg('string_view','string_view');reg('algorithm','equal_range push_heap prev_permutation fill count all_of none_of');reg('cctype','isalpha isdigit isspace toupper');reg('bit','countl_zero bit_floor bit_ceil');reg('cmath','pow floor ceil');reg('type_traits','is_same_v is_nothrow_move_constructible_v is_convertible_v is_copy_constructible_v is_move_constructible_v');reg('optional','optional nullopt');reg('utility','forward');reg('algorithm','copy_if remove copy_n');reg('cstddef','ptrdiff_t');reg('iterator','distance advance');reg('span','span');reg('sstream','istringstream ostringstream');reg('tuple','tuple tie make_tuple');
reg('concepts','convertible_to same_as derived_from');reg('variant','variant visit get_if holds_alternative');reg('numbers','numbers');reg('type_traits','is_base_of_v is_abstract_v is_polymorphic_v is_copy_assignable_v');reg('stdexcept','runtime_error logic_error');reg('typeinfo','bad_cast');reg('exception','exception');
// type traits are numerous and regular, so match them by pattern
const TRAIT=/^(is_|has_virtual|remove_|add_|enable_if|conditional|conjunction|disjunction|negation|decay|common_type|common_reference|invoke_result|void_t|true_type|false_type|bool_constant|integral_constant|underlying_type|make_unsigned|make_signed|type_identity|alignment_of|rank|extent)/;
module.exports=n=>H[n]||(TRAIT.test(n)?'type_traits':undefined);
