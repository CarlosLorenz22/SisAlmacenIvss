<?php

namespace Yajra\Pdo;

// Primero definir las constantes necesarias
if (!defined('Yajra\Pdo\OCI_DEFAULT')) {
    define('Yajra\Pdo\OCI_DEFAULT', defined('OCI_DEFAULT') ? constant('OCI_DEFAULT') : 0);
}

if (!defined('Yajra\Pdo\OCI_COMMIT_ON_SUCCESS')) {
    define('Yajra\Pdo\OCI_COMMIT_ON_SUCCESS', defined('OCI_COMMIT_ON_SUCCESS') ? constant('OCI_COMMIT_ON_SUCCESS') : 32);
}

if (!defined('Yajra\Pdo\OCI_ASSOC')) {
    define('Yajra\Pdo\OCI_ASSOC', defined('OCI_ASSOC') ? constant('OCI_ASSOC') : 2);
}

if (!defined('Yajra\Pdo\OCI_NUM')) {
    define('Yajra\Pdo\OCI_NUM', defined('OCI_NUM') ? constant('OCI_NUM') : 3);
}

if (!defined('Yajra\Pdo\OCI_BOTH')) {
    define('Yajra\Pdo\OCI_BOTH', defined('OCI_BOTH') ? constant('OCI_BOTH') : 4);
}

if (!defined('Yajra\Pdo\OCI_DTYPE_LOB')) {
    define('Yajra\Pdo\OCI_DTYPE_LOB', defined('OCI_DTYPE_LOB') ? constant('OCI_DTYPE_LOB') : 113);
}

if (!defined('Yajra\Pdo\SQLT_CHR')) {
    define('Yajra\Pdo\SQLT_CHR', defined('SQLT_CHR') ? constant('SQLT_CHR') : 1);
}

// Bridge de funciones OCI8 al namespace Yajra\Pdo
if (!function_exists('Yajra\Pdo\oci_connect')) {
    function oci_connect($username, $password, $connection_string, $character_set = null, $session_mode = null) {
        $session_mode = $session_mode ?? constant('OCI_DEFAULT');
        return \oci_connect($username, $password, $connection_string, $character_set, $session_mode);
    }
}

if (!function_exists('Yajra\Pdo\oci_pconnect')) {
    function oci_pconnect($username, $password, $connection_string, $character_set = null, $session_mode = null) {
        $session_mode = $session_mode ?? constant('OCI_DEFAULT');
        return \oci_pconnect($username, $password, $connection_string, $character_set, $session_mode);
    }
}

if (!function_exists('Yajra\Pdo\oci_error')) {
    function oci_error($resource = null) {
        return \oci_error($resource);
    }
}

if (!function_exists('Yajra\Pdo\oci_parse')) {
    function oci_parse($connection, $sql) {
        return \oci_parse($connection, $sql);
    }
}

if (!function_exists('Yajra\Pdo\oci_execute')) {
    function oci_execute($statement, $mode = null) {
        $mode = $mode ?? constant('OCI_COMMIT_ON_SUCCESS');
        return \oci_execute($statement, $mode);
    }
}

if (!function_exists('Yajra\Pdo\oci_fetch_array')) {
    function oci_fetch_array($statement, $mode = null) {
        return \oci_fetch_array($statement, $mode);
    }
}

if (!function_exists('Yajra\Pdo\oci_fetch_assoc')) {
    function oci_fetch_assoc($statement) {
        return \oci_fetch_assoc($statement);
    }
}

if (!function_exists('Yajra\Pdo\oci_num_fields')) {
    function oci_num_fields($statement) {
        return \oci_num_fields($statement);
    }
}

if (!function_exists('Yajra\Pdo\oci_field_name')) {
    function oci_field_name($statement, $field) {
        return \oci_field_name($statement, $field);
    }
}

if (!function_exists('Yajra\Pdo\oci_field_type')) {
    function oci_field_type($statement, $field) {
        return \oci_field_type($statement, $field);
    }
}

if (!function_exists('Yajra\Pdo\oci_commit')) {
    function oci_commit($connection) {
        return \oci_commit($connection);
    }
}

if (!function_exists('Yajra\Pdo\oci_rollback')) {
    function oci_rollback($connection) {
        return \oci_rollback($connection);
    }
}

if (!function_exists('Yajra\Pdo\oci_close')) {
    function oci_close($connection) {
        return \oci_close($connection);
    }
}

if (!function_exists('Yajra\Pdo\oci_bind_by_name')) {
    function oci_bind_by_name($statement, $bv_name, &$variable, $maxlength = -1, $type = null) {
        $type = $type ?? constant('SQLT_CHR');
        return \oci_bind_by_name($statement, $bv_name, $variable, $maxlength, $type);
    }
}

if (!function_exists('Yajra\Pdo\oci_new_descriptor')) {
    function oci_new_descriptor($connection, $type = null) {
        $type = $type ?? constant('OCI_DTYPE_LOB');
        return \oci_new_descriptor($connection, $type);
    }
}
